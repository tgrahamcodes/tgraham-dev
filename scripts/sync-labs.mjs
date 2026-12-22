import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const source = path.resolve(process.env.SECURITY_LABS_DIR || path.join(root, '..', 'security-labs'))

// security-labs folder name -> website lab folder / slug.
// The two repos name some labs differently (the website keeps the
// parentheses), so each source folder is mapped explicitly.
const labs = {
	'you-had-me-at-alert': 'you-had-me-at-alert()',
	'thank-you-for-your-service-account': 'thank-you-for-your-service(account)',
	'TRUN-to-the-dark-side': 'TRUN-to-the-dark-side',
	'there-is-no-place-like-127.0.0.1': 'there-is-no-place-like-127.0.0.1',
	'guilty-until-proven-innocent': 'guilty-until-proven-innocent',
	'four-frames-and-a-funeral': 'four-frames-and-a-funeral',
}

const apply = process.argv.includes('--apply')
const plan = []
const issues = [] // block --apply
const warnings = [] // reported, but do not block

const IMAGE_EXT = /\.(png|jpe?g|webp|gif|svg)$/i
const markdownImage = /!\[[^\]]*\]\(\s*(?:<([^>]+)>|([^\s)]+))/g
const htmlImage = /<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi
// [text](target) that is not an image; target may carry a #fragment
const markdownLink = /(?<!!)\[[^\]]*\]\(\s*(?:<([^>]+)>|([^\s)]+))/g

const isExternal = (ref) =>
	/^[a-z][a-z0-9+.-]*:/i.test(ref) || ref.startsWith('/') || ref.startsWith('#')

// Resolve a reference relative to a document's folder (both relative to the
// lab root). Returns null if it is external or escapes the lab.
function resolveRef(docDir, ref) {
	let decoded
	try {
		decoded = decodeURIComponent(ref.split('#')[0])
	} catch {
		return { error: `invalid URL ${ref}` }
	}
	if (!decoded || decoded.includes('\\')) return { error: `unsupported path ${ref}` }
	const target = path.posix.normalize(path.posix.join(docDir, decoded))
	if (target.startsWith('..') || target.startsWith('/'))
		return { error: `path leaves the lab: ${ref}` }
	return { target }
}

// Find a file by relative path ignoring letter case, the way macOS does.
// Returns the path as actually spelled on disk.
async function findCaseInsensitive(baseDir, rel) {
	let current = baseDir
	const parts = []
	for (const part of rel.split('/')) {
		let entries
		try {
			entries = await fs.readdir(current)
		} catch {
			return null
		}
		const hit =
			entries.find((e) => e === part) ??
			entries.find((e) => e.toLowerCase() === part.toLowerCase())
		if (!hit) return null
		parts.push(hit)
		current = path.join(current, hit)
	}
	return parts.join('/')
}

// Only regular files that really live inside the lab folder (no symlink escapes).
async function isInsideLab(labSource, rel) {
	try {
		const real = await fs.realpath(path.join(labSource, rel))
		const realLab = await fs.realpath(labSource)
		return real.startsWith(realLab + path.sep) && (await fs.stat(real)).isFile()
	} catch {
		return false
	}
}

for (const [sourceLab, lab] of Object.entries(labs)) {
	const labSource = path.join(source, sourceLab)

	try {
		await fs.access(path.join(labSource, 'README.md'))
	} catch {
		issues.push(`${sourceLab}: README.md not found in ${source}`)
		continue
	}

	// Walk README.md and every .md page it links to (and those pages' links).
	const queue = ['README.md']
	const docs = new Set()
	const images = new Set()

	while (queue.length) {
		const doc = queue.shift()
		if (docs.has(doc)) continue
		docs.add(doc)

		const markdown = await fs.readFile(path.join(labSource, doc), 'utf8')
		const docDir = path.posix.dirname(doc) === '.' ? '' : path.posix.dirname(doc)

		plan.push([path.join(labSource, doc), path.join(root, 'src', 'app', 'labs', lab, doc)])

		for (const match of markdown.matchAll(markdownLink)) {
			const raw = match[1] || match[2]
			if (isExternal(raw) || !raw.split('#')[0].toLowerCase().endsWith('.md')) continue
			const { target, error } = resolveRef(docDir, raw)
			if (error) {
				issues.push(`${sourceLab}/${doc}: link ${error}`)
				continue
			}
			const found = await findCaseInsensitive(labSource, target)
			if (!found || !(await isInsideLab(labSource, found))) {
				warnings.push(`${sourceLab}/${doc}: linked page not found: ${raw}`)
				continue
			}
			queue.push(found)
		}

		const imageRefs = [
			...[...markdown.matchAll(markdownImage)].map((m) => m[1] || m[2]),
			...[...markdown.matchAll(htmlImage)].map((m) => m[1]),
		]
		for (const raw of imageRefs) {
			if (isExternal(raw)) continue
			const { target, error } = resolveRef(docDir, raw)
			if (error || !IMAGE_EXT.test(target ?? '')) {
				issues.push(`${sourceLab}/${doc}: image requires manual review: ${raw}`)
				continue
			}
			if (!(await isInsideLab(labSource, target))) {
				// The site serves images by exact name, so a case mismatch counts as missing.
				const other = await findCaseInsensitive(labSource, target)
				warnings.push(
					`${sourceLab}/${doc}: missing image ${raw}` +
						(other ? ` (on disk as ${other}; letter case differs)` : '')
				)
				continue
			}
			images.add(target)
		}
	}

	for (const rel of images) {
		plan.push([path.join(labSource, rel), path.join(root, 'public', 'lab-evidence', lab, rel)])
	}
}

console.log(`Source: ${source}\n`)

for (const [src, dest] of plan) {
	console.log(`${path.relative(source, src)} -> ${path.relative(root, dest)}`)
}

if (warnings.length) {
	console.warn(
		'\nWarnings (these will show as alt text or a broken link on the site):\n' +
			warnings.join('\n')
	)
}

if (issues.length) {
	console.error('\nResolve these references before applying:\n' + issues.join('\n'))
	process.exitCode = 1
} else if (!apply) {
	console.log('\nDry run successful. Review files before using --apply.')
	console.log(`Files ready to synchronize: ${plan.length}`)
} else {
	for (const [src, dest] of plan) {
		await fs.mkdir(path.dirname(dest), { recursive: true })
		await fs.copyFile(src, dest)
	}

	console.log(`\nSuccessfully synchronized ${plan.length} files.`)
}

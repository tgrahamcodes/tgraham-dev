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
const issues = []

const imagePattern = /!\[[^\]]*\]\(\s*(?:<([^>]+)>|([^\s)]+))/g

for (const [sourceLab, lab] of Object.entries(labs)) {
	const labSource = path.join(source, sourceLab)
	const readme = path.join(labSource, 'README.md')
	let markdown

	try {
		markdown = await fs.readFile(readme, 'utf8')
	} catch {
		issues.push(`${sourceLab}: README.md not found in ${source}`)
		continue
	}

	plan.push([readme, path.join(root, 'src', 'app', 'labs', lab, 'README.md')])

	const images = new Set()

	for (const match of markdown.matchAll(imagePattern)) {
		const raw = match[1] || match[2]
		let relative

		try {
			relative = decodeURIComponent(raw).replace(/^\.\//, '')
		} catch {
			issues.push(`${lab}: invalid image URL ${raw}`)
			continue
		}

		if (
			!relative.startsWith('screenshots/') ||
			relative.includes('\\') ||
			relative.split('/').some((p) => p === '..' || p === '.') ||
			!/\.(png|jpe?g|webp|gif|svg)$/i.test(relative)
		) {
			issues.push(`${lab}: image requires manual review: ${raw}`)
			continue
		}

		images.add(relative)
	}

	for (const relative of images) {
		const src = path.join(labSource, relative)

		try {
			const realSource = await fs.realpath(src)
			const realLab = await fs.realpath(labSource)

			if (
				!realSource.startsWith(realLab + path.sep) ||
				!(await fs.stat(realSource)).isFile()
			) {
				throw new Error('Not a regular file inside lab')
			}

			plan.push([src, path.join(root, 'public', 'lab-evidence', lab, relative)])
		} catch {
			issues.push(`${lab}: missing or unsafe image ${relative}`)
		}
	}
}

console.log(`Source: ${source}\n`)

for (const [src, dest] of plan) {
	console.log(`${path.relative(source, src)} -> ${path.relative(root, dest)}`)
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

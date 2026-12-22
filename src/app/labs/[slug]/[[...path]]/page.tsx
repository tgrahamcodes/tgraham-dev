import fs from 'fs'
import path from 'path'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize'

// ─── lab metadata ──────────────────────────────────────────
const labs: Record<string, { title: string; icon: string; folder: string }> = {
	'guilty-until-proven-innocent': {
		title: 'guilty until proven innocent',
		icon: '🔬',
		folder: 'guilty-until-proven-innocent',
	},
	'four-frames-and-a-funeral': {
		title: 'four frames and a funeral',
		icon: '📶',
		folder: 'four-frames-and-a-funeral',
	},
	'TRUN-to-the-dark-side': {
		title: 'TRUN to the dark side',
		icon: '💥',
		folder: 'TRUN-to-the-dark-side',
	},
	'thank-you-for-your-service(account)': {
		title: 'Thank you! for your service(account)',
		icon: '🙏',
		folder: 'thank-you-for-your-service(account)',
	},
	'you-had-me-at-alert()': {
		title: 'you had me at alert()',
		icon: '💌',
		folder: 'you-had-me-at-alert()',
	},
	'no-source-no-problem': {
		title: 'no source, no problem',
		icon: '🕵️‍♂️',
		folder: 'no-source-no-problem',
	},
	'the-unallocated-truth': {
		title: 'the unallocated truth',
		icon: '👻',
		folder: 'the-unallocated-truth',
	},
	'there-is-no-place-like-127.0.0.1': {
		title: 'there is no place like 127.0.0.1',
		icon: '🏠',
		folder: 'there-is-no-place-like-127.0.0.1',
	},
}

// ─── locate lab documents ──────────────────────────────────
const LABS_ROOT = path.join(process.cwd(), 'src', 'app', 'labs')
const IMAGE_EXT = /\.(png|jpe?g|webp|gif|svg)$/i

// Raw HTML in the write-ups (e.g. <img width=...>) is rendered, then sanitized
// so nothing in a write-up can run as script on the site.
const sanitizeSchema = {
	...defaultSchema,
	attributes: {
		...defaultSchema.attributes,
		img: ['src', 'alt', 'title', 'width', 'height'],
	},
}

// Normalize a path relative to a document's folder; null if it leaves the lab.
function resolveInLab(docDir: string, ref: string): string | null {
	if (!ref || /^[a-z][a-z0-9+.-]*:/i.test(ref) || ref.startsWith('/') || ref.startsWith('#'))
		return null
	let decoded: string
	try {
		decoded = decodeURIComponent(ref)
	} catch {
		return null
	}
	const target = path.posix.normalize(path.posix.join(docDir, decoded))
	if (target.startsWith('..') || target.startsWith('/')) return null
	return target
}

// Find a file under baseDir by relative path, ignoring letter case (macOS
// does, so links like llmnr-poisoning.md -> LLMNR-Poisoning.md work locally).
function findCaseInsensitive(baseDir: string, rel: string): string | null {
	let current = baseDir
	const parts: string[] = []
	for (const part of rel.split('/').filter(Boolean)) {
		if (part === '.' || part === '..') return null
		let entries: string[]
		try {
			entries = fs.readdirSync(current)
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

function readDoc(folder: string, docPath: string): string | null {
	const found = findCaseInsensitive(path.join(LABS_ROOT, folder), docPath)
	if (!found || !found.toLowerCase().endsWith('.md')) return null
	try {
		return fs.readFileSync(path.join(LABS_ROOT, folder, found), 'utf8')
	} catch {
		return null
	}
}

const encodePath = (p: string) => p.split('/').map(encodeURIComponent).join('/')

// ─── page ──────────────────────────────────────────────────
export default async function LabPage({
	params,
}: {
	params: Promise<{ slug: string; path?: string[] }>
}) {
	const { slug, path: segments = [] } = await params
	const lab = labs[slug]

	if (!lab) {
		return <main style={{ color: '#cad3f5', padding: '2rem' }}>404 — lab not found!</main>
	}

	// /labs/<slug> -> README.md, /labs/<slug>/a/b -> a/b.md
	const parts = segments.map((s) => {
		try {
			return decodeURIComponent(s)
		} catch {
			return s
		}
	})
	const isSubPage = parts.length > 0
	const docPath = isSubPage ? `${parts.join('/')}.md` : 'README.md'
	const docDir = path.posix.dirname(docPath) === '.' ? '' : path.posix.dirname(docPath)
	const content =
		readDoc(lab.folder, docPath) ??
		(isSubPage ? '# 404\n\npage not found.' : '# error\n\ncould not load readme.')

	return (
		<main
			style={{
				background: 'transparent',
				minHeight: '100vh',
				padding: '2rem',
				fontFamily: 'JetBrains Mono, monospace',
			}}
		>
			{/* top bar */}
			<div style={{ marginBottom: '2rem' }}>
				<Link
					href={isSubPage ? `/labs/${encodeURIComponent(slug)}` : '/labs'}
					style={{ color: '#8bd5ca' }}
				>
					{isSubPage ? 'cd ..' : 'cd ../labs'}
				</Link>
			</div>

			{/* container */}
			<div
				style={{
					maxWidth: '860px',
					margin: '0 auto',
					border: '1px solid #8bd5ca',
					borderRadius: '10px',
					padding: '2rem',
					color: '#cad3f5',
					backgroundColor: 'rgba(30, 32, 48, 0.75)',
					backdropFilter: 'blur(4px)',
				}}
			>
				{/* header */}
				<div
					style={{
						display: 'flex',
						gap: '10px',
						borderBottom: '1px solid #494d64',
						paddingBottom: '1rem',
						marginBottom: '1.5rem',
					}}
				>
					<span style={{ fontSize: '20px' }}>{lab.icon}</span>
					<span style={{ color: '#8bd5ca', fontSize: '13px' }}>{lab.title}</span>
				</div>

				{/* markdown */}
				<div className="readme-content">
					<ReactMarkdown
						remarkPlugins={[remarkGfm]}
						rehypePlugins={[rehypeRaw, [rehypeSanitize, sanitizeSchema]]}
						components={{
							// Links to other .md files in the lab open as lab sub-pages.
							a: ({ href, children }) => {
								const [target, hash] = (href ?? '').split('#')
								const resolved = target ? resolveInLab(docDir, target) : null
								if (resolved && resolved.toLowerCase().endsWith('.md')) {
									const page = resolved.replace(/\.md$/i, '')
									const url =
										page.toLowerCase() === 'readme'
											? `/labs/${encodeURIComponent(slug)}`
											: `/labs/${encodeURIComponent(slug)}/${encodePath(page)}`
									return (
										<Link href={hash ? `${url}#${hash}` : url}>{children}</Link>
									)
								}
								return <a href={href}>{children}</a>
							},
							// Images resolve relative to the current document, served from public/.
							img: ({ src, alt, width, height }) => {
								const resolved =
									typeof src === 'string' ? resolveInLab(docDir, src) : null
								if (!resolved || !IMAGE_EXT.test(resolved))
									return <span>{alt}</span>
								return (
									<img
										src={`/lab-evidence/${encodeURIComponent(lab.folder)}/${encodePath(resolved)}`}
										alt={alt ?? ''}
										width={width}
										height={height}
										loading="lazy"
									/>
								)
							},
						}}
					>
						{content}
					</ReactMarkdown>
				</div>
			</div>

			{/* styles */}
			<style>{`
        .readme-content {
          font-size: 13px;
          line-height: 1.8;
          color: #a5adcb;
        }
        
        .readme-content img {
          max-width: 100%;
          height: auto;
          display: block;
          margin: 1rem auto;
          border-radius: 6px;
        }
        .readme-content h1 {
          color: #cad3f5;
          font-size: 20px;
        }
        .readme-content h2 {
          color: #cad3f5;
          font-size: 16px;
          border-bottom: 1px solid #494d64;
          padding-bottom: 0.5rem;
          margin-top: 2rem;
        }
        .readme-content h3 {
          color: #cad3f5;
          font-size: 14px;
          margin-top: 1.5rem;
        }
        .readme-content code {
          background: #313244;
          padding: 2px 6px;
          border-radius: 4px;
          color: #a6da95;
        }
        .readme-content pre {
          background: #1e2030;
          padding: 1rem;
          border-radius: 8px;
          overflow-x: auto;
          border: 1px solid #494d64;
        }
        .readme-content table {
          width: 100%;
          border-collapse: collapse;
          margin: 1rem 0;
          font-size: 12px;
        }
        .readme-content th {
          background: #313244;
          color: #cad3f5;
          padding: 8px 12px;
          text-align: left;
          border: 1px solid #494d64;
        }
        .readme-content td {
          padding: 8px 12px;
          border: 1px solid #494d64;
          color: #a5adcb;
        }
        .readme-content tr:nth-child(even) {
          background: #1e2030;
        }
        .readme-content a {
          color: #8bd5ca;
          text-decoration: underline;
        }
        .readme-content ul {
          padding-left: 1.5rem;
          margin: 0.5rem 0;
        }
        .readme-content li {
          margin: 0.25rem 0;
        }
      `}</style>
		</main>
	)
}

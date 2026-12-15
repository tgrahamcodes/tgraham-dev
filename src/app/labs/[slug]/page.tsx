import fs from 'fs'
import path from 'path'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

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

// ─── read local README.md ──────────────────────────────────
function getReadme(slug: string) {
	const folder = labs[slug]?.folder ?? slug
	try {
		const filePath = path.join(process.cwd(), 'src', 'app', 'labs', folder, 'README.md')
		return fs.readFileSync(filePath, 'utf8')
	} catch {
		return '# error\n\ncould not load readme.'
	}
}

// ─── page ──────────────────────────────────────────────────
export default async function LabPage({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params
	const lab = labs[slug]
	const content = getReadme(slug)

	if (!lab) {
		return <main style={{ color: '#cad3f5', padding: '2rem' }}>404 — lab not found!</main>
	}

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
				<Link href="/labs" style={{ color: '#8bd5ca' }}>
					cd ../labs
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
        components={{
            img: ({ src, alt }) => {
                const relative = typeof src === 'string'
                    ? src.replace(/^\.\//, '')
                    : ''

                if (
                    !relative.startsWith('screenshots/') ||
                    relative.split('/').includes('..')
                ) return <span>{alt}</span>

                const imagePath = relative.split('/')
                    .map(encodeURIComponent).join('/')

                return (
                    <img
                        src={`/lab-evidence/${encodeURIComponent(slug)}/${imagePath}`}
                        alt={alt ?? ''}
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

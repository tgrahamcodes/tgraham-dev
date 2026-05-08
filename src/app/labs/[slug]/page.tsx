import fs from 'fs'
import path from 'path'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'

// ─── lab metadata ──────────────────────────────────────────

const labs: Record<string, { title: string; icon: string; folder: string }> = {
	'guilty-until-proven-innocent': {
		title: 'guilty until proven innocent',
		icon: '🔬',
		folder: 'guilty-until-proven-innocent-a-binary-triage-lab',
	},

	'four-frames-and-a-funeral': {
		title: 'four frames and a funeral',
		icon: '🦈',
		folder: 'four-frames-and-a-funeral',
	},

	'exploit-dev-bof': {
		title: 'exploit development — buffer overflow',
		icon: '💥',
		folder: 'exploit-dev-bof',
	},

	'active-directory-attack-lab': {
		title: 'active directory attack lab',
		icon: '🐕',
		folder: 'active-directory-attack-lab',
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
					<ReactMarkdown>{content}</ReactMarkdown>
				</div>
			</div>

			{/* styles */}
			<style>{`
				.readme-content {
					font-size: 13px;
					line-height: 1.8;
					color: #a5adcb;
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
			`}</style>
		</main>
	)
}

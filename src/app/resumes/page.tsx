'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ShieldCheck, CodeXml, Eye, Download, ChevronDown, FileText, X } from 'lucide-react'
import ResumeViewer from '@/components/ResumeViewer'

type Resume = {
	title: string
	description: string
	accent: string
	icon: typeof ShieldCheck
	file?: string
}

const resumes: Resume[] = [
	{
		title: 'Application Security',
		description: 'Secure code review, vulnerability research and remediation.',
		accent: '#8bd5ca',
		icon: ShieldCheck,
		file: 'Thomas_Graham_AppSec',
	},
	{
		title: 'Software Engineering',
		description: 'Application development and security software engineering.',
		accent: '#c6a0f6',
		icon: CodeXml,
		// file: 'Thomas_Graham_SWE', // enable once both files are published
	},
]

function DownloadMenu({ file, title }: { file: string; title: string }) {
	const menu = useRef<HTMLDetailsElement>(null)

	useEffect(() => {
		const closeOutside = (event: PointerEvent) => {
			if (event.target instanceof Node && !menu.current?.contains(event.target)) {
				menu.current?.removeAttribute('open')
			}
		}
		document.addEventListener('pointerdown', closeOutside)
		return () => document.removeEventListener('pointerdown', closeOutside)
	}, [])

	return (
		<details
			ref={menu}
			className="resume-download"
			onKeyDown={(event) => {
				if (event.key === 'Escape' && menu.current?.open) {
					event.preventDefault()
					menu.current.open = false
					menu.current.querySelector('summary')?.focus()
				}
			}}
		>
			<summary className="resume-button resume-primary" aria-label={`Download ${title} résumé`}>
				<Download size={14} /> Download <ChevronDown size={13} className="resume-chevron" />
			</summary>
			<div className="resume-options">
				{(['pdf', 'docx'] as const).map((format) => (
					<a
						key={format}
						href={`/resumes/${file}.${format}`}
						download={`${file}.${format}`}
						onClick={() => {
							if (menu.current) {
								menu.current.open = false
								menu.current.querySelector('summary')?.focus()
							}
						}}
					>
						<FileText size={15} color={format === 'pdf' ? '#ed8796' : '#8aadf4'} />
						{format === 'pdf' ? 'PDF (.pdf)' : 'Word (.docx)'}
					</a>
				))}
			</div>
		</details>
	)
}

function ResumeCard({ resume, expanded, onToggle }: {
	resume: Resume
	expanded: boolean
	onToggle: (button: HTMLButtonElement) => void
}) {
	const Icon = resume.icon
	return (
		<article className="resume-card">
			<div className="resume-card-heading">
				<Icon size={23} color={resume.accent} aria-hidden="true" />
				<div>
					<h2>{resume.title}</h2>
					<p>{resume.description}</p>
				</div>
			</div>
			{resume.file ? (
				<div className="resume-actions">
					<button
						type="button"
						className="resume-button resume-outline"
						aria-expanded={expanded}
						aria-controls={expanded ? 'inline-resume-viewer' : undefined}
						onClick={(event) => onToggle(event.currentTarget)}
					>
						{expanded ? <X size={14} /> : <Eye size={14} />}
						{expanded ? 'Hide résumé' : 'View résumé'}
					</button>
					<DownloadMenu file={resume.file} title={resume.title} />
				</div>
			) : (
				<p className="resume-pending">Coming soon.</p>
			)}
		</article>
	)
}

export default function ResumePage() {
	const [selected, setSelected] = useState<Resume | null>(null)
	const viewerRef = useRef<HTMLDivElement>(null)
	const triggerRef = useRef<HTMLButtonElement | null>(null)

	useEffect(() => {
		if (selected) {
			viewerRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
		}
	}, [selected])

	function closeViewer() {
		setSelected(null)
		triggerRef.current?.focus()
	}

	return (
		<main className="resume-page">
			<nav className="resume-nav" aria-label="Breadcrumb">
				<div><Link href="/">~/tgraham</Link><span>/resumes</span></div>
				<Link href="/">$ cd</Link>
			</nav>
			<div className="resume-content">
				<p className="resume-kicker">// resumes</p>
				<h1>Thomas Graham</h1>
				<p className="resume-intro">Software Engineering · Application Security · Vulnerability Research</p>
				<div className="resume-cards">
					{resumes.map((resume) => (
						<ResumeCard
							key={resume.title}
							resume={resume}
							expanded={selected?.title === resume.title}
							onToggle={(button) => {
								triggerRef.current = button
								setSelected((current) => current?.title === resume.title ? null : resume)
							}}
						/>
					))}
				</div>
			</div>
			{selected?.file && (
				<div id="inline-resume-viewer" className="resume-inline" ref={viewerRef}>
					<ResumeViewer
						key={selected.file}
						title={selected.title}
						file={selected.file}
						accent={selected.accent}
						onClose={closeViewer}
					/>
				</div>
			)}
			<style>{`
				.resume-page { min-height: 100vh; padding: 2rem 2rem 7rem; background: transparent; color: #cad3f5; font-family: 'JetBrains Mono', monospace; }
				.resume-nav { display: flex; align-items: center; justify-content: space-between; font-size: 13px; margin-bottom: 2rem; }
				.resume-nav a { color: #8bd5ca; text-decoration: none; }
				.resume-nav span { color: #a6da95; }
				.resume-nav a:hover { color: #a6da95; }
				.resume-content { max-width: 640px; margin: 0 auto; }
				.resume-inline { width: min(1120px, 100%); margin: 24px auto 0; scroll-margin-top: 24px; }
				.resume-kicker { color: #8bd5ca; font-size: 12px; margin-bottom: 8px; }
				.resume-content h1 { font-size: 23px; font-weight: 600; line-height: 1.4; }
				.resume-intro { color: #a5adcb; font-size: 12px; line-height: 1.7; margin: 6px 0 24px; }
				.resume-cards { display: grid; gap: 14px; }
				.resume-card { padding: 18px; background: #1e2030; border: 1px solid #363a4f; border-radius: 10px; }
				.resume-card:focus-within { border-color: #59617e; }
				.resume-card-heading { display: flex; align-items: flex-start; gap: 12px; }
				.resume-card-heading > svg { flex-shrink: 0; margin-top: 2px; }
				.resume-card-heading h2 { font-size: 14px; font-weight: 600; margin-bottom: 5px; }
				.resume-card-heading p { color: #a5adcb; font-size: 12px; line-height: 1.6; }
				.resume-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px; }
				.resume-button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 8px 12px; border: 1px solid #8bd5ca; border-radius: 6px; font: inherit; font-size: 12px; font-weight: 600; line-height: 1.4; text-decoration: none; cursor: pointer; white-space: nowrap; transition: background 150ms, border-color 150ms; }
				.resume-outline { color: #8bd5ca; background: transparent; }
				.resume-outline:hover { background: #8bd5ca15; }
				.resume-primary { color: #181926; background: #8bd5ca; }
				.resume-primary:hover { background: #a6da95; border-color: #a6da95; }
				.resume-download { position: relative; }
				.resume-download summary { list-style: none; }
				.resume-download summary::-webkit-details-marker { display: none; }
				.resume-download[open] .resume-chevron { transform: rotate(180deg); }
				.resume-options { position: absolute; top: calc(100% + 6px); left: 0; min-width: 158px; background: #24273a; border: 1px solid #494d64; border-radius: 7px; padding: 4px; z-index: 20; box-shadow: 0 8px 22px #0005; }
				.resume-options a { display: flex; align-items: center; gap: 9px; padding: 9px 10px; border-radius: 4px; color: #cad3f5; text-decoration: none; font-size: 12px; white-space: nowrap; }
				.resume-options a:hover, .resume-options a:focus-visible { background: #363a4f; }
				.resume-page a:focus-visible, .resume-page button:focus-visible, .resume-page summary:focus-visible { outline: 2px solid #b7bdf8; outline-offset: 3px; }
				.resume-pending { margin-top: 16px; font-size: 12px; color: #a5adcb; }
				@media (max-width: 480px) {
					.resume-page { padding: 1.25rem 1rem 7rem; }
					.resume-card { padding: 14px; }
					.resume-options { left: auto; right: 0; }
				}
			`}</style>
		</main>
	)
}

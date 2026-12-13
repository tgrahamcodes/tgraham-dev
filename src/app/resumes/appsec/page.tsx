import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import ResumeViewer from '@/components/ResumeViewer'

export default function AppSecResume() {
	return (
		<main className="direct-resume-page">
			<nav className="direct-resume-nav" aria-label="Résumé navigation">
				<Link href="/resumes"><ArrowLeft size={14} aria-hidden="true" /> Back to résumés</Link>
				<span>~/resumes/appsec</span>
			</nav>
			<ResumeViewer title="Application Security" file="Thomas_Graham_AppSec" />
			<style>{`
				.direct-resume-page { width: min(1120px, 100%); min-height: 100vh; margin: 0 auto; padding: 24px 24px 100px; color: #cad3f5; font-family: 'JetBrains Mono', ui-monospace, monospace; }
				.direct-resume-nav { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; font-size: 12px; }
				.direct-resume-nav a { display: inline-flex; align-items: center; gap: 7px; color: #8bd5ca; text-decoration: none; }
				.direct-resume-nav a:hover { color: #a6da95; }
				.direct-resume-nav a:focus-visible { outline: 2px solid #b7bdf8; outline-offset: 3px; }
				.direct-resume-nav span { color: #939ab7; }
				@media (max-width: 600px) { .direct-resume-page { padding: 16px 12px 100px; } .direct-resume-nav span { display: none; } }
			`}</style>
		</main>
	)
}

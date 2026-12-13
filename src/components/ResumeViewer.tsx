import type { CSSProperties } from 'react'
import { Download, ExternalLink, FileText, ShieldCheck, CodeXml, X } from 'lucide-react'

type ResumeViewerProps = {
	title: string
	file: string
	accent?: string
	onClose?: () => void
}

export default function ResumeViewer({ title, file, accent = '#8bd5ca', onClose }: ResumeViewerProps) {
	const pdf = `/resumes/${file}.pdf`
	const Icon = title === 'Application Security' ? ShieldCheck : CodeXml
	const headingId = `resume-viewer-${file}`

	return (
		<section className="appsec-viewer" aria-labelledby={headingId} style={{ '--viewer-accent': accent } as CSSProperties}>
			<div className="appsec-viewer-card">
				<header className="appsec-viewer-header">
					<div className="appsec-viewer-heading">
						<div className="appsec-viewer-icon">
							<Icon size={21} aria-hidden="true" />
						</div>
						<div>
							<h2 id={headingId}>{title} Résumé</h2>
							<p>Thomas Graham <span aria-hidden="true">·</span> PDF</p>
						</div>
					</div>
					<div className="appsec-viewer-actions">
						<a href={pdf} target="_blank" rel="noopener noreferrer" className="appsec-viewer-button appsec-viewer-outline">
							<ExternalLink size={14} aria-hidden="true" /> Open PDF
						</a>
						<a href={pdf} download={`${file}.pdf`} className="appsec-viewer-button appsec-viewer-primary">
							<Download size={14} aria-hidden="true" /> Download PDF
						</a>
						{onClose && (
							<button type="button" onClick={onClose} aria-label="Close résumé viewer" className="appsec-viewer-button appsec-viewer-outline">
								<X size={14} aria-hidden="true" /> Close
							</button>
						)}
					</div>
				</header>

				<div className="appsec-viewer-document">
					<iframe
						src={`${pdf}#page=1&view=FitH&navpanes=0`}
						title={`Thomas Graham — ${title} Résumé`}
					/>
				</div>
				<footer className="appsec-viewer-footer">
					<span><FileText size={12} aria-hidden="true" /> {file}.pdf</span>
					<a href={pdf} target="_blank" rel="noopener noreferrer">Can't see the document? Open PDF</a>
				</footer>
			</div>

			<style>{`
				.appsec-viewer {
					display: block;
					width: 100%;
					min-width: 0;
					color: #cad3f5;
					font-family: 'JetBrains Mono', ui-monospace, monospace;
				}
				.appsec-viewer-footer a { color: var(--viewer-accent); text-decoration: none; }
				.appsec-viewer-footer a:hover { color: #a6da95; }
				.appsec-viewer-card {
					display: block;
					background: #1e2030;
					border: 1px solid #363a4f;
					border-radius: 10px;
					overflow: hidden;
					box-shadow: 0 12px 36px #0004;
				}
				.appsec-viewer-header {
					display: flex;
					align-items: center;
					justify-content: space-between;
					flex-wrap: wrap;
					gap: 14px;
					padding: 15px 18px;
					border-bottom: 1px solid #363a4f;
				}
				.appsec-viewer-heading { display: flex; align-items: center; gap: 12px; min-width: 0; }
				.appsec-viewer-icon {
					display: grid; place-items: center; width: 38px; height: 38px;
					flex-shrink: 0; color: var(--viewer-accent); background: color-mix(in srgb, var(--viewer-accent) 7%, transparent);
					border: 1px solid color-mix(in srgb, var(--viewer-accent) 19%, transparent); border-radius: 8px;
				}
				.appsec-viewer-heading h2 { font-size: 14px; font-weight: 600; line-height: 1.5; margin: 0; }
				.appsec-viewer-heading p { font-size: 11px; color: #a5adcb; margin: 4px 0 0; }
				.appsec-viewer-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
				.appsec-viewer-button {
					display: inline-flex; align-items: center; justify-content: center;
					gap: 7px; padding: 8px 11px; border: 1px solid var(--viewer-accent);
					border-radius: 6px; font: inherit; font-size: 12px; cursor: pointer; font-weight: 600;
					line-height: 1.4; text-decoration: none; white-space: nowrap;
					transition: background 150ms, border-color 150ms;
				}
				.appsec-viewer-outline { color: var(--viewer-accent); background: transparent; }
				.appsec-viewer-outline:hover { background: color-mix(in srgb, var(--viewer-accent) 8%, transparent); }
				.appsec-viewer-primary { color: #181926; background: var(--viewer-accent); }
				.appsec-viewer-primary:hover { background: #a6da95; border-color: #a6da95; }
				.appsec-viewer a:focus-visible, .appsec-viewer button:focus-visible { outline: 2px solid #b7bdf8; outline-offset: 3px; }
				.appsec-viewer-document { background: #181926; padding: 8px; }
				.appsec-viewer-document iframe {
					display: block; width: 100%; height: max(460px, calc(100vh - 220px));
					height: max(460px, calc(100dvh - 220px));
					border: 1px solid #363a4f; border-radius: 5px; background: #24273a;
				}
				.appsec-viewer-footer {
					display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;
					gap: 8px; padding: 10px 18px; border-top: 1px solid #363a4f;
					color: #939ab7; font-size: 10px;
				}
				.appsec-viewer-footer span { display: inline-flex; gap: 6px; align-items: center; overflow-wrap: anywhere; }
				@media (max-width: 600px) {
					.appsec-viewer-header { padding: 12px; }
					.appsec-viewer-actions { width: 100%; }
					.appsec-viewer-actions a, .appsec-viewer-actions button { flex: 1 1 auto; }
					.appsec-viewer-document { padding: 4px; }
					.appsec-viewer-document iframe { height: max(400px, calc(100dvh - 240px)); }
					.appsec-viewer-footer { padding: 10px 12px; }
				}
			`}</style>
		</section>
	)
}

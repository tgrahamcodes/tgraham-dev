'use client'

import './globals.css'
import BackgroundCanvas from '@/components/BackgroundCanvas'

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en">
			<body style={{ margin: 0, padding: 0, background: '#1e2030', position: 'relative' }}>
				{/* ── background canvas — always behind everything ── */}
				<BackgroundCanvas />

				{/* ── page content ── */}
				<div style={{ position: 'relative', zIndex: 1 }}>{children}</div>

				{/* ── available for work pill — all pages ── */}
				<a
					href="https://www.linkedin.com/in/tgrahamcodes && mailto:hi@tgraham.dev"
					style={{
						position: 'fixed',
						bottom: '2rem',
						right: '2rem',
						display: 'flex',
						alignItems: 'center',
						gap: '8px',
						background: 'rgba(166,218,149,0.12)',
						border: '1px solid rgba(166,218,149,0.35)',
						borderRadius: '20px',
						padding: '10px 20px',
						fontSize: '13px',
						color: '#a6da95',
						letterSpacing: '0.08em',
						fontFamily: 'JetBrains Mono, monospace',
						zIndex: 100,
						textDecoration: 'none',
						cursor: 'pointer',
					}}
					onMouseEnter={(e) =>
						(e.currentTarget.style.background = 'rgba(166,218,149,0.2)')
					}
					onMouseLeave={(e) =>
						(e.currentTarget.style.background = 'rgba(166,218,149,0.12)')
					}
				>
					<div
						style={{
							width: '8px',
							height: '8px',
							borderRadius: '50%',
							background: '#a6da95',
							animation: 'pulse 2s ease-in-out infinite',
						}}
						onClick={(_x: React.MouseEvent<HTMLDivElement>) => {
							window.open(
								'https://www.linkedin.com/in/tgrahamcodes/',
								'_blank',
								'noopener,noreferrer'
							)
						}}
					/>
					available for work! reach out
				</a>

				<style>{`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50%       { opacity: 0.3; }
          }
          * { box-sizing: border-box; }
          body { overflow-x: hidden; }
        `}</style>
			</body>
		</html>
	)
}

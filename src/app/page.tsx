'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Maximize2, Plus } from 'lucide-react'

// ─── types ───────────────────────────────────────────────
interface Tag {
	label: string
	color: keyof typeof tagColors
}

interface Lab {
	id: string
	title: string
	path: string
	description: string
	image: string
	icon: string
	tags: Tag[]
	date: string
	href: string
}

// ─── tag colors ───────────────────────────────
const tagColors = {
	'red-team': {
		bg: 'rgba(237,135,150,0.18)',
		color: '#ed8796',
		border: 'rgba(237,135,150,0.35)',
	},
	'blue-team': {
		bg: 'rgba(138,173,244,0.18)',
		color: '#8aadf4',
		border: 'rgba(138,173,244,0.35)',
	},
	learning: { bg: 'rgba(145,215,227,0.18)', color: '#91d7e3', border: 'rgba(145,215,227,0.35)' },
	comingsoon: {
		bg: 'rgba(245,223,127,0.18)',
		color: '#f5df7f',
		border: 'rgba(245,223,127,0.35)',
	},
	hardware: { bg: 'rgba(166,218,149,0.18)', color: '#a6da95', border: 'rgba(166,218,149,0.35)' },
	troubleshooting: {
		bg: 'rgba(183,189,248,0.18)',
		color: '#b7bdf8',
		border: 'rgba(183,189,248,0.35)',
	},
	malware: { bg: 'rgba(198,160,246,0.18)', color: '#c6a0f6', border: 'rgba(198,160,246,0.35)' },
	triage: { bg: 'rgba(139,213,202,0.18)', color: '#8bd5ca', border: 'rgba(139,213,202,0.35)' },
	osint: { bg: 'rgba(183,189,248,0.18)', color: '#b7bdf8', border: 'rgba(183,189,248,0.35)' },
	wifi: { bg: 'rgba(145,215,227,0.18)', color: '#91d7e3', border: 'rgba(145,215,227,0.35)' },
	'exploit-dev': {
		bg: 'rgba(245,169,127,0.18)',
		color: '#f5a97f',
		border: 'rgba(245,169,127,0.35)',
	},
	bof: { bg: 'rgba(238,212,159,0.18)', color: '#eed49f', border: 'rgba(238,212,159,0.35)' },
	forensics: { bg: 'rgba(166,218,149,0.18)', color: '#a6da95', border: 'rgba(166,218,149,0.35)' },
	xss: { bg: 'rgba(245,169,127,0.18)', color: '#f5a97f', border: 'rgba(245,169,127,0.35)' },
	kerberos: { bg: 'rgba(138,173,244,0.18)', color: '#8aadf4', border: 'rgba(138,173,244,0.35)' },
	'active-directory': {
		bg: 'rgba(183,189,248,0.18)',
		color: '#b7bdf8',
		border: 'rgba(183,189,248,0.35)',
	},
	handshake: { bg: 'rgba(145,215,227,0.18)', color: '#91d7e3', border: 'rgba(145,215,227,0.35)' },
	'vt-cli': { bg: 'rgba(139,213,202,0.18)', color: '#8bd5ca', border: 'rgba(139,213,202,0.35)' },
} as const

// ─── lab data (newest first) ──────────────────────────────
const labs: Lab[] = [
	{
		id: 'there-is-no-place-like-127.0.0.1',
		title: 'there is no place like 127.0.0.1',
		path: '~/labs/there-is-no-place-like-127.0.0.1/',
		description:
			'Home SOC with Wazuh, Sysmon, OpenWrt syslog, custom detection rules, and validated Kerberoasting alerts.',
		image: '/images/labs/soc-lab.png',
		icon: '📚',
		tags: [
			{ label: 'blue-team', color: 'blue-team' },
			{ label: 'detection-engineering', color: 'blue-team' },
			{ label: 'wazuh', color: 'hardware' },
			{ label: 'kerberos', color: 'kerberos' },
		],
		date: 'may 22, 2026',
		href: '/labs/there-is-no-place-like-127.0.0.1',
	},
	{
		id: 'you-had-me-at-alert()',
		title: 'you had me at alert()',
		path: '~/labs/you-had-me-at-alert()/',
		description:
			'Stored XSS in DVWA, browser security, session protection, social engineering risks, and remediation.',
		image: '/images/labs/beef.png',
		icon: '🪝',
		tags: [
			{ label: 'red-team', color: 'red-team' },
			{ label: 'xss', color: 'xss' },
			{ label: 'malware', color: 'malware' },
			{ label: 'browser-exploitation', color: 'exploit-dev' },
			{ label: 'osint', color: 'osint' },
		],
		date: 'may 17, 2026',
		href: '/labs/you-had-me-at-alert()/',
	},
	{
		id: 'guilty-until-proven-innocent',
		title: 'guilty until proven innocent',
		path: '~/labs/guilty-until-proven-innocent/',
		description: 'Three-case binary triage of untrusted software, static analysis, antivirus findings, and supply-chain risk.',
		image: '/images/labs/virustotal.png',
		icon: '🔬',
		tags: [
			{ label: 'malware', color: 'malware' },
			{ label: 'triage', color: 'triage' },
			{ label: 'osint', color: 'osint' },
			{ label: 'vt-cli', color: 'vt-cli' },
		],
		date: 'may 7, 2026',
		href: '/labs/guilty-until-proven-innocent',
	},
	{
		id: 'four-frames-and-a-funeral',
		title: 'four frames and a funeral',
		path: '~/labs/four-frames-and-a-funeral/',
		description: 'WPA2 handshake capture and analysis in a controlled wireless lab. Password recovery verification pending.',
		image: '/images/labs/wireshark.jpg',
		icon: '📶',
		tags: [
			{ label: 'red-team', color: 'red-team' },
			{ label: 'wifi', color: 'wifi' },
			{ label: 'handshake', color: 'handshake' },
			{ label: 'in progress', color: 'comingsoon' },
		],
		date: 'apr 28, 2026',
		href: '/labs/four-frames-and-a-funeral',
	},
	{
		id: 'TRUN-to-the-dark-side',
		title: 'TRUN to the dark side',
		path: '~/labs/TRUN-to-the-dark-side/',
		description: 'Stack-based buffer overflow research in Vulnserver: memory corruption, debugger analysis, and mitigation strategies.',
		image: '/images/labs/msf.png',
		icon: '💥',
		tags: [
			{ label: 'red-team', color: 'red-team' },
			{ label: 'exploit-dev', color: 'exploit-dev' },
			{ label: 'bof', color: 'bof' },
		],
		date: 'apr 14, 2026',
		href: '/labs/TRUN-to-the-dark-side',
	},
	{
		id: 'thank-you-for-your-service(account)',
		title: 'thank you for your service (account)',
		path: '~/labs/thank-you-for-your-service(account)/',
		description: 'Active Directory security lab covering credential attacks, privilege relationships, lateral movement, and defensive controls.',
		image: '/images/labs/bloodhound.png',
		icon: '🙏',
		tags: [
			{ label: 'red-team', color: 'red-team' },
			{ label: 'kerberos', color: 'kerberos' },
			{ label: 'active-directory', color: 'active-directory' },
		],
		date: 'mar 22, 2026',
		href: '/labs/thank-you-for-your-service(account)',
	},
]

// ─── dismissed tab stack ──────────────────────────────────
function DismissedTabs({
	dismissed,
	onRestore,
}: {
	dismissed: string[]
	onRestore: (id: string) => void
}) {
	if (dismissed.length === 0) return null

	const dismissedLabs = dismissed
		.map((id) => labs.find((l) => l.id === id))
		.filter(Boolean) as Lab[]
	return (
		<div
			style={{
				position: 'fixed',
				bottom: '5rem',
				right: '2rem',
				display: 'flex',
				flexDirection: 'column',
				gap: '4px',
				zIndex: 50,
				fontFamily: 'JetBrains Mono, monospace',
			}}
		>
			{dismissedLabs.map((lab) => (
				<div
					key={lab.id}
					style={{
						background: '#313244',
						border: '1px solid #494d64',
						borderLeft: '2px solid #8bd5ca',
						borderRadius: '6px',
						padding: '6px 10px',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'space-between',
						gap: '12px',
						minWidth: '220px',
						cursor: 'pointer',
						transition: 'border-color 0.2s, background 0.2s',
					}}
					onMouseEnter={(e) => {
						const el = e.currentTarget as HTMLDivElement
						el.style.background = '#363a4f'
						el.style.borderColor = '#8bd5ca'
					}}
					onMouseLeave={(e) => {
						const el = e.currentTarget as HTMLDivElement
						el.style.background = '#313244'
						el.style.borderColor = '#494d64'
						el.style.borderLeftColor = '#8bd5ca'
					}}
					onClick={() => onRestore(lab.id)}
				>
					<div
						style={{
							display: 'flex',
							alignItems: 'center',
							gap: '8px',
							overflow: 'hidden',
						}}
					>
						<span style={{ fontSize: '12px', flexShrink: 0 }}>{lab.icon}</span>
						<span
							style={{
								fontSize: '10px',
								color: '#a5adcb',
								whiteSpace: 'nowrap',
								overflow: 'hidden',
								textOverflow: 'ellipsis',
								maxWidth: '150px',
							}}
						>
							{lab.title}
						</span>
					</div>
					<Plus size={11} color="#8bd5ca" style={{ flexShrink: 0 }} />
				</div>
			))}
		</div>
	)
}

// ─── lab card ─────────────────────────────────────────────
function LabCard({ lab, onDismiss }: { lab: Lab; onDismiss: (id: string) => void }) {
	return (
		<div
			style={{
				background: '#363a4f',
				border: '1px solid #494d64',
				borderRadius: '10px',
				overflow: 'hidden',
				fontFamily: 'JetBrains Mono, monospace',
				transition: 'border-color 0.25s, transform 0.25s, box-shadow 0.25s',
				cursor: 'pointer',
			}}
			onClick={() => (window.location.href = lab.href)}
			onMouseEnter={(e) => {
				const el = e.currentTarget as HTMLDivElement
				el.style.borderColor = '#8bd5ca'
				el.style.transform = 'translateY(-3px)'
				el.style.boxShadow = '0 4px 24px rgba(139,213,202,0.12)'
			}}
			onMouseLeave={(e) => {
				const el = e.currentTarget as HTMLDivElement
				el.style.borderColor = '#494d64'
				el.style.transform = 'translateY(0)'
				el.style.boxShadow = 'none'
			}}
		>
			{/* ── top bar ── */}
			<div
				style={{
					padding: '0.6rem 0.85rem',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					borderBottom: '1px solid #494d64',
					background: '#313244',
					gap: '8px',
				}}
			>
				{/* icon + teal underline + title */}
				<div
					style={{
						display: 'flex',
						alignItems: 'center',
						gap: '8px',
						overflow: 'hidden',
					}}
				>
					<div
						style={{
							display: 'flex',
							flexDirection: 'column',
							gap: '3px',
							flexShrink: 0,
						}}
					>
						<span style={{ fontSize: '14px', lineHeight: 1 }}>{lab.icon}</span>
						<div
							style={{
								height: '2px',
								width: '100%',
								background: '#8bd5ca',
								borderRadius: '1px',
							}}
						/>
					</div>
					<span
						style={{
							fontSize: '10px',
							color: '#cad3f5',
							whiteSpace: 'nowrap',
							overflow: 'hidden',
							textOverflow: 'ellipsis',
							letterSpacing: '0.02em',
						}}
					>
						{lab.title}
					</span>
				</div>

				{/* controls */}
				<div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
					<Link
						href={lab.href}
						onClick={(e) => e.stopPropagation()}
						aria-label={`Open ${lab.title}`}
						style={{ color: '#6e738d', display: 'flex', transition: 'color 0.2s' }}
						onMouseEnter={(e) => (e.currentTarget.style.color = '#8bd5ca')}
						onMouseLeave={(e) => (e.currentTarget.style.color = '#6e738d')}
					>
						<Maximize2 size={12} />
					</Link>
					<button
						onClick={(e) => {
							e.stopPropagation()
							onDismiss(lab.id)
						}}
						aria-label={`Dismiss ${lab.title}`}
						style={{
							background: 'none',
							border: 'none',
							padding: 0,
							cursor: 'pointer',
							color: '#6e738d',
							display: 'flex',
							transition: 'color 0.2s',
							fontFamily: 'JetBrains Mono, monospace',
							fontSize: '16px',
							lineHeight: 1,
						}}
						onMouseEnter={(e) => (e.currentTarget.style.color = '#ed8796')}
						onMouseLeave={(e) => (e.currentTarget.style.color = '#6e738d')}
					>
						×
					</button>
				</div>
			</div>

			{/* ── image ── */}
			<div
				style={{
					width: '100%',
					height: '138px',
					overflow: 'hidden',
					background: '#313244',
					borderBottom: '1px solid #494d64',
				}}
			>
				<img
					src={lab.image}
					alt={lab.title}
					style={{ width: '100%', height: '100%', objectFit: 'cover' }}
				/>
			</div>

			{/* ── body ── */}
			<div style={{ padding: '0.85rem 1rem 0.5rem' }}>
				<div
					style={{
						fontSize: '11px',
						color: '#8bd5ca',
						marginBottom: '0.4rem',
						letterSpacing: '0.02em',
					}}
				>
					{lab.title}
				</div>
				<div
					style={{
						fontSize: '10px',
						color: '#a5adcb',
						lineHeight: 1.6,
						marginBottom: '0.75rem',
					}}
				>
					{lab.description}
				</div>
				<div
					style={{
						display: 'flex',
						flexWrap: 'wrap',
						gap: '5px',
						marginBottom: '0.75rem',
					}}
				>
					{lab.tags.map((tag) => {
						const c = tagColors[tag.color]
						return (
							<span
								key={tag.label}
								style={{
									fontSize: '9px',
									padding: '2px 8px',
									borderRadius: '20px',
									fontWeight: 500,
									letterSpacing: '0.05em',
									textTransform: 'uppercase',
									background: c.bg,
									color: c.color,
									border: `1px solid ${c.border}`,
								}}
							>
								{tag.label}
							</span>
						)
					})}
				</div>
				<div
					style={{
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'space-between',
						borderTop: '1px solid #494d64',
						paddingTop: '0.6rem',
					}}
				>
					<span style={{ fontSize: '9px', color: '#6e738d' }}>{lab.date}</span>
					<Link
						href={lab.href}
						onClick={(e) => e.stopPropagation()}
						style={{
							fontSize: '9px',
							color: '#6e738d',
							textDecoration: 'none',
							transition: 'color 0.2s',
						}}
						onMouseEnter={(e) => (e.currentTarget.style.color = '#8bd5ca')}
						onMouseLeave={(e) => (e.currentTarget.style.color = '#6e738d')}
					>
						$ cat writeup.md →
					</Link>
				</div>
			</div>
		</div>
	)
}

// ─── labs page ────────────────────────────────────────────
export default function Labs() {
	const [dismissed, setDismissed] = useState<string[]>([])
	const visible = labs.filter((l) => !dismissed.includes(l.id))

	const dismiss = (id: string) => setDismissed((prev) => [...prev, id])
	const restore = (id: string) => setDismissed((prev) => prev.filter((d) => d !== id))

	return (
		<main
			style={{
				background: 'transparent',
				minHeight: '100vh',
				fontFamily: 'JetBrains Mono, monospace',
				padding: '2rem',
			}}
		>
			{/* ── breadcrumb header ── */}
			<div
				style={{
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					marginBottom: '2rem',
				}}
			>
				<div
					style={{
						display: 'flex',
						alignItems: 'center',
						fontSize: '13px',
						letterSpacing: '0.02em',
					}}
				>
					<Link
						href="/"
						style={{
							color: '#8bd5ca',
							textDecoration: 'none',
							transition: 'color 0.2s',
						}}
						onMouseEnter={(e) => (e.currentTarget.style.color = '#a6da95')}
						onMouseLeave={(e) => (e.currentTarget.style.color = '#8bd5ca')}
					>
						~/tgraham
					</Link>
					<span
						style={{ color: '#f5a97f', cursor: 'default', transition: 'color 0.2s' }}
						onMouseEnter={(e) => (e.currentTarget.style.color = '#fab387')}
						onMouseLeave={(e) => (e.currentTarget.style.color = '#f5a97f')}
					>
						/labs
					</span>
				</div>

				{/* $ cd */}
				<Link
					href="/"
					style={{
						fontSize: '13px',
						color: '#6e738d',
						textDecoration: 'none',
						letterSpacing: '0.04em',
						transition: 'color 0.2s',
					}}
					onMouseEnter={(e) => (e.currentTarget.style.color = '#8bd5ca')}
					onMouseLeave={(e) => (e.currentTarget.style.color = '#6e738d')}
				>
					$ cd
				</Link>
			</div>

			{/* ── card grid ── */}
			<div
				style={{
					display: 'grid',
					gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
					gap: '1rem',
				}}
			>
				{visible.length === 0 ? (
					<div
						style={{
							gridColumn: '1 / -1',
							display: 'flex',
							flexDirection: 'column',
							alignItems: 'center',
							justifyContent: 'center',
							height: '60vh',
							gap: '1rem',
						}}
					>
						<div
							style={{
								fontSize: '42px',
								color: '#8bd5ca',
								letterSpacing: '-0.02em',
								fontWeight: 300,
							}}
						>
							wow. rude.
						</div>
						<div style={{ fontSize: '11px', color: '#6e738d' }}>
							$ ls -la labs/ → 0 results
						</div>
					</div>
				) : (
					visible.map((lab) => <LabCard key={lab.id} lab={lab} onDismiss={dismiss} />)
				)}
			</div>

			{/* ── dismissed tab stack ── */}
			<DismissedTabs dismissed={dismissed} onRestore={restore} />
		</main>
	)
}

'use client'

import Link from 'next/link'
import { useState, useRef, useEffect } from 'react'

type TermState = 'idle' | 'new-password' | 'retype-password' | 'passwd-success' | 'vista'
type Modal = 'hiring' | null

const ARCH_LOGO = `                  -\`
                 .o+\`
                \`ooo/
               \`+oooo:
              \`+oooooo:
              -+oooooo+:
            \`/:-:++oooo+:
           \`/++++/+++++++:
          \`/++++++++++++++:
         \`/+++ooooooooooooo/\`
        ./ooosssso++osssssso+\`
       .oossssso-\`\`\`\`/ossssss+\`
      -osssssso.      :ssssssso.
     :osssssss/        osssso+++.
    /ossssssss/        +ssssooo/-
  \`/ossssso+/:-        -:/+osssso+-
 \`+sso+:-\`                 \`.-/+oso:
\`++:.                           \`-/+/
.\`                                 \`/`

const SWATCHES = [
	'#ed8796',
	'#f5a97f',
	'#eed49f',
	'#a6da95',
	'#8bd5ca',
	'#8aadf4',
	'#c6a0f6',
	'#b7bdf8',
]

const SPECS = [
	{ key: 'os', val: 'tgraham.dev x86_64' },
	{ key: 'host', val: 'the internet' },
	{ key: 'shell', val: 'zsh' },
	{ key: 'terminal', val: 'kitty' },
	{ key: 'wm', val: 'your imagination' },
	{ key: 'theme', val: 'Catppuccin Macchiato' },
	{ key: 'font', val: 'JetBrains Mono NF' },
]

function weatherIcon(code: number) {
	if (code === 0) return { icon: '☀️', color: '#eed49f' }
	if (code <= 3) return { icon: '⛅', color: '#b7bdf8' }
	if (code <= 67) return { icon: '🌧️', color: '#91d7e3' }
	if (code <= 77) return { icon: '❄️', color: '#f4dbd6' }
	return { icon: '⛈️', color: '#c6a0f6' }
}

const NAV_LINKS = [
	{ label: 'about', href: '/about' },
	{ label: 'awesome', href: '/awesome' },
	{ label: 'contact', href: '/contact' },
	{ label: 'labs', href: '/labs' },
	{ label: 'resumes', href: '/resumes' },
	{ label: 'school-projects', href: '/school-projects' },
	{ label: 'teaching', href: '/teaching' },
]

// ─── cool rect overlay ────────────────────────────────────
interface CoolRect {
	x: number
	y: number
	w: number
	h: number
}

function CoolRectOverlay({ rect, onDone }: { rect: CoolRect; onDone: () => void }) {
	const [phase, setPhase] = useState<'drawing' | 'showing' | 'fading'>('drawing')
	const PADDING = 12
	const x = rect.x - PADDING
	const y = rect.y - PADDING
	const w = rect.w + PADDING * 2
	const h = rect.h + PADDING * 2
	const perimeter = (w + h) * 2

	useEffect(() => {
		const t1 = setTimeout(() => setPhase('showing'), 800)
		const t2 = setTimeout(() => setPhase('fading'), 10000)
		const t3 = setTimeout(() => onDone(), 11000)
		return () => {
			clearTimeout(t1)
			clearTimeout(t2)
			clearTimeout(t3)
		}
	}, [onDone])

	useEffect(() => {
		const handler = () => {
			setPhase('fading')
			setTimeout(onDone, 600)
		}
		window.addEventListener('click', handler)
		return () => window.removeEventListener('click', handler)
	}, [onDone])

	return (
		<svg
			style={{
				position: 'fixed',
				inset: 0,
				width: '100vw',
				height: '100vh',
				pointerEvents: 'none',
				zIndex: 500,
			}}
		>
			<rect
				x={x}
				y={y}
				width={w}
				height={h}
				fill="none"
				stroke="#8bd5ca"
				strokeWidth="2"
				strokeDasharray={perimeter}
				strokeDashoffset={phase === 'drawing' ? perimeter : 0}
				opacity={phase === 'fading' ? 0 : 1}
				style={{
					transition:
						phase === 'drawing'
							? 'stroke-dashoffset 0.8s ease-in-out'
							: phase === 'fading'
								? 'opacity 0.6s ease'
								: 'none',
					filter: 'drop-shadow(0 0 6px #8bd5ca)',
				}}
			/>
			{/* "yes." label */}
			{phase !== 'drawing' && (
				<text
					x={x + w - 4}
					y={y - 6}
					fill="#8bd5ca"
					fontSize="11"
					fontFamily="JetBrains Mono, monospace"
					textAnchor="end"
					opacity={phase === 'fading' ? 0 : 1}
					style={{
						transition: 'opacity 0.6s ease',
						filter: 'drop-shadow(0 0 4px #8bd5ca)',
					}}
				>
					yes.
				</text>
			)}
		</svg>
	)
}

export default function Home() {
	const [input, setInput] = useState('')
	const [output, setOutput] = useState<string | null>(null)
	const [termState, setTermState] = useState<TermState>('idle')
	const inputRef = useRef<HTMLInputElement>(null)
	const neofetchRef = useRef<HTMLDivElement>(null)
	const [menu, setMenu] = useState<{ x: number; y: number } | null>(null)
	const [linksOpen, setLinksOpen] = useState(false)
	const [modal, setModal] = useState<Modal>(null)
	const [hiringMsg, setHiringMsg] = useState('')
	const [hiringDone, setHiringDone] = useState(false)
	const [weather, setWeather] = useState<{ temp: number; code: number } | null>(null)
	const [time, setTime] = useState('')
	const [coolRect, setCoolRect] = useState<CoolRect | null>(null)

	useEffect(() => {
		inputRef.current?.focus()
	}, [])

	useEffect(() => {
		const tick = () => {
			const now = new Date()
			let h = now.getHours()
			const m = now.getMinutes().toString().padStart(2, '0')
			const ampm = h >= 12 ? 'PM' : 'AM'
			h = h % 12 || 12
			setTime(`${h}:${m} ${ampm}`)
		}
		tick()
		const id = setInterval(tick, 1000)
		return () => clearInterval(id)
	}, [])

	useEffect(() => {
		fetch(
			'https://api.open-meteo.com/v1/forecast?latitude=42.3601&longitude=-71.0589&current_weather=true&temperature_unit=fahrenheit'
		)
			.then((r) => r.json())
			.then((d) =>
				setWeather({
					temp: Math.round(d.current_weather.temperature),
					code: d.current_weather.weathercode,
				})
			)
			.catch(() => null)
	}, [])

	useEffect(() => {
		const close = () => {
			setMenu(null)
			setLinksOpen(false)
		}
		window.addEventListener('click', close)
		return () => window.removeEventListener('click', close)
	}, [])

	useEffect(() => {
		const handler = (e: KeyboardEvent) => {
			if (e.key === 'Escape') setModal(null)
		}
		window.addEventListener('keydown', handler)
		return () => window.removeEventListener('keydown', handler)
	}, [])

	const handleAmICool = () => {
		setMenu(null)
		const el = neofetchRef.current
		if (!el) return
		const r = el.getBoundingClientRect()
		setCoolRect({ x: r.left, y: r.top, w: r.width, h: r.height })
	}

	const handleCommand = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key !== 'Enter') return
		const cmd = input.trim().toLowerCase()
		setInput('')
		if (termState === 'vista') return
		if (termState === 'new-password') {
			setOutput('New password: \nRetype new password:')
			setTermState('retype-password')
			return
		}
		if (termState === 'retype-password') {
			setOutput(
				'New password: \nRetype new password: \npasswd: password updated successfully'
			)
			setTermState('passwd-success')
			return
		}
		if (termState === 'passwd-success') {
			if (['su -', 'su-', 'su'].includes(cmd)) {
				setTermState('vista')
				setOutput(null)
				return
			}
			setOutput('ya right.')
			setTermState('idle')
			return
		}
		if (cmd === 'whoami') setOutput('not me.')
		else if (['sudo passwd root', 'su root'].includes(cmd)) {
			setOutput('New password:')
			setTermState('new-password')
		} else if (cmd === '') setOutput(null)
		else setOutput('ya right.')
	}

	const focusInput = () => inputRef.current?.focus()
	const promptColor = termState === 'vista' ? '#ed8796' : '#8bd5ca'
	const w = weather ? weatherIcon(weather.code) : null

	const submitHiring = async () => {
		if (!hiringMsg.trim()) return
		try {
			await fetch('https://formspree.io/f/YOURFORMSPREEKEY', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ message: hiringMsg }),
			})
		} finally {
			setHiringDone(true)
		}
	}

	return (
		<main
			style={{
				position: 'relative',
				width: '100%',
				height: '100vh',
				overflow: 'hidden',
				background: 'transparent',
				fontFamily: 'JetBrains Mono, monospace',
			}}
			onContextMenu={(e) => {
				e.preventDefault()
				e.stopPropagation()
				setMenu({ x: e.clientX, y: e.clientY })
				setLinksOpen(false)
				return false
			}}
		>
			{/* ── cool rect overlay ── */}
			{coolRect && <CoolRectOverlay rect={coolRect} onDone={() => setCoolRect(null)} />}

			{/* ── navbar ── */}
			<nav
				style={{
					position: 'absolute',
					top: 0,
					left: 0,
					right: 0,
					padding: '1.5rem 2rem',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					zIndex: 10,
				}}
			>
				<span style={{ fontSize: '13px', color: '#8bd5ca' }}>~/tgraham</span>
				<div
					style={{
						display: 'flex',
						alignItems: 'center',
						gap: '1.25rem',
						background: 'rgba(49,50,68,0.7)',
						border: '1px solid #494d64',
						borderRadius: '8px',
						padding: '0.5rem 1.25rem',
						backdropFilter: 'blur(8px)',
					}}
				>
					{NAV_LINKS.map(({ label, href }) => (
						<Link
							key={label}
							href={href}
							style={{
								fontSize: '10px',
								color: '#a5adcb',
								textDecoration: 'none',
								letterSpacing: '0.04em',
								transition: 'color 0.2s',
							}}
							onMouseEnter={(e) => (e.currentTarget.style.color = '#8bd5ca')}
							onMouseLeave={(e) => (e.currentTarget.style.color = '#a5adcb')}
						>
							{label}
						</Link>
					))}
				</div>
				<Link
					href="/contact"
					style={{ fontSize: '11px', color: '#8bd5ca', textDecoration: 'none' }}
					onMouseEnter={(e) => (e.currentTarget.style.color = '#a6da95')}
					onMouseLeave={(e) => (e.currentTarget.style.color = '#8bd5ca')}
				>
					contact →
				</Link>
			</nav>

			{/* ── neofetch block ── */}
			<div
				ref={neofetchRef}
				style={{
					position: 'absolute',
					top: '28%',
					left: '2rem',
					display: 'flex',
					gap: '1.5rem',
					alignItems: 'flex-start',
				}}
			>
				<pre
					style={{
						fontFamily: 'JetBrains Mono, monospace',
						fontSize: '9px',
						lineHeight: 1.3,
						margin: 0,
						background: 'linear-gradient(135deg, #8bd5ca, #c6a0f6)',
						WebkitBackgroundClip: 'text',
						WebkitTextFillColor: 'transparent',
						backgroundClip: 'text',
					}}
				>
					{ARCH_LOGO}
				</pre>
				<div
					style={{
						display: 'flex',
						flexDirection: 'column',
						gap: '2px',
						paddingTop: '4px',
					}}
				>
					<div
						style={{
							fontSize: '10px',
							color: '#8bd5ca',
							marginBottom: '4px',
							letterSpacing: '0.04em',
						}}
					>
						TOMS-ON-ARCH
					</div>
					<div
						style={{
							width: '100%',
							height: '1px',
							background: '#494d64',
							marginBottom: '4px',
						}}
					/>
					{SPECS.map((s) => (
						<div key={s.key} style={{ fontSize: '9px', display: 'flex', gap: '6px' }}>
							<span style={{ color: '#8bd5ca', minWidth: '60px' }}>{s.key}:</span>
							<span style={{ color: '#a5adcb' }}>{s.val}</span>
						</div>
					))}
					<div style={{ display: 'flex', gap: '3px', marginTop: '6px' }}>
						{SWATCHES.map((c) => (
							<div
								key={c}
								style={{
									width: '14px',
									height: '14px',
									background: c,
									borderRadius: '2px',
								}}
							/>
						))}
					</div>
				</div>
			</div>

			{/* ── bio card ── */}
			<div
				style={{
					position: 'absolute',
					top: '8%',
					right: '1%',
					width: '210px',
					background: 'rgba(36,39,58,0.88)',
					border: '1px solid #f4dbd6',
					borderRadius: '10px',
					padding: '1rem',
					display: 'flex',
					flexDirection: 'column',
					gap: '0.5rem',
				}}
			>
				<div style={{ fontSize: '11px', color: '#f4dbd6' }}>hey 👋</div>
				<div style={{ fontSize: '10px', color: '#f0c6c6', lineHeight: 1.7 }}>
					i'm tom. i break things professionally and occasionally get paid for it.
				</div>
				<div style={{ height: '1px', background: 'rgba(244,219,214,0.2)' }} />
				<div style={{ fontSize: '9px', color: '#f0c6c6', lineHeight: 1.8, opacity: 0.8 }}>
					ms cybersecurity, wpi. bs computer science, wpi.
					<br />
					5+ yrs teaching cs & cyber.
					<br />
					Previously found a critical SQLinjection in prod.. 👀!
					<br />
					Inquires or ppl looking for talented cyber, and SWE:
					<br />
					<span
						style={{
							fontSize: '16px',
							color: '#c6a0f6',
							lineHeight: '1.8',
							opacity: '0.8',
						}}
					>
						hi@tgraham.dev
					</span>
					<br />
					<span
						style={{
							fontSize: '16px',
							color: '#eed49f',
							lineHeight: '1.8',
							opacity: '0.8',
						}}
					>
						tomxgraham@pm.me
					</span>
				</div>
			</div>

			{/* ── kerri <3 ── */}
			<div
				style={{
					position: 'absolute',
					top: '50%',
					right: '1%',
					width: '210px',
					background: 'rgba(36,39,58,0.88)',
					border: '1.5px solid #f4dbd6',
					borderRadius: '10px',
					padding: '1rem',
					display: 'flex',
					flexDirection: 'column',
					gap: '0.5rem',
				}}
			>
				<img style={{ objectFit: 'fill' }} src="/images/ker.png" />
			</div>

			{/* ── card at 70% ── */}
			<div
				style={{
					position: 'absolute',
					top: '70%',
					transform: 'translateY(-50%)',
					left: 0,
					right: 0,
					padding: '0 2rem',
					display: 'flex',
					flexDirection: 'column',
					gap: '0.5rem',
				}}
			>
				<div
					style={{
						fontSize: '12px',
						color: '#8bd5ca',
						letterSpacing: '0.08em',
						marginBottom: '0.25rem',
					}}
				>
					security researcher
				</div>
				<div
					style={{
						fontSize: '42px',
						fontWeight: 300,
						color: '#cad3f5',
						letterSpacing: '-0.02em',
						lineHeight: 1,
					}}
				>
					tom graham
				</div>
				<div style={{ fontSize: '11px', color: '#6e738d', letterSpacing: '0.05em' }}>
					builder. breaker. wpi.
				</div>
				<div onClick={focusInput} style={{ marginTop: '1rem', cursor: 'text' }}>
					{output && (
						<div
							style={{
								fontSize: '11px',
								color: '#ed8796',
								marginBottom: '0.25rem',
								whiteSpace: 'pre-line',
							}}
						>
							{output}
						</div>
					)}
					{termState === 'vista' ? (
						<div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
							<span style={{ fontSize: '11px', color: '#ed8796' }}>
								idiot@WindowsVista:~$
							</span>
							<span
								style={{ fontSize: '11px', color: '#6e738d', userSelect: 'none' }}
							>
								HOW DO I EXIT VIM?!
							</span>
							<div
								style={{
									width: '8px',
									height: '14px',
									background: '#8bd5ca',
									animation: 'blink 1s step-end infinite',
								}}
							/>
						</div>
					) : (
						<div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
							<span style={{ fontSize: '11px', color: promptColor }}>
								TOMS-ON-ARCH $
							</span>
							<div
								style={{
									position: 'relative',
									display: 'flex',
									alignItems: 'center',
								}}
							>
								<input
									ref={inputRef}
									value={input}
									onChange={(e) => setInput(e.target.value)}
									onKeyDown={handleCommand}
									spellCheck={false}
									autoComplete="off"
									type={
										['new-password', 'retype-password'].includes(termState)
											? 'password'
											: 'text'
									}
									style={{
										background: 'transparent',
										border: 'none',
										outline: 'none',
										color: '#cad3f5',
										fontFamily: 'JetBrains Mono, monospace',
										fontSize: '11px',
										width: input.length > 0 ? `${input.length + 1}ch` : '1ch',
										caretColor: '#8bd5ca',
										padding: 0,
										margin: 0,
									}}
								/>
								{input.length === 0 && (
									<div
										style={{
											width: '8px',
											height: '14px',
											background: '#8bd5ca',
											animation: 'blink 1s step-end infinite',
											marginLeft: '1px',
										}}
									/>
								)}
							</div>
						</div>
					)}
				</div>
			</div>

			{/* ── widgets ── */}
			<div
				style={{
					position: 'absolute',
					bottom: '2rem',
					left: '2rem',
					display: 'flex',
					gap: '0.75rem',
				}}
			>
				<div
					style={{
						width: '160px',
						height: '80px',
						background: '#313244',
						border: '1px solid #494d64',
						borderRadius: '10px',
						padding: '0.75rem',
						display: 'flex',
						flexDirection: 'column',
						justifyContent: 'space-between',
					}}
				>
					<div style={{ fontSize: '9px', color: '#6e738d', letterSpacing: '0.08em' }}>
						boston, ma
					</div>
					<div
						style={{
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'space-between',
						}}
					>
						<span style={{ fontSize: '24px', lineHeight: 1 }}>{w?.icon ?? '...'}</span>
						<span
							style={{
								fontSize: '22px',
								color: w?.color ?? '#cad3f5',
								fontWeight: 300,
							}}
						>
							{weather ? `${weather.temp}°` : '--°'}
						</span>
					</div>
				</div>
				<div
					style={{
						width: '160px',
						height: '80px',
						background: '#313244',
						border: '1px solid #494d64',
						borderRadius: '10px',
						padding: '0.75rem',
						display: 'flex',
						flexDirection: 'column',
						justifyContent: 'space-between',
					}}
				>
					<div style={{ fontSize: '9px', color: '#6e738d', letterSpacing: '0.08em' }}>
						local time
					</div>
					<div
						style={{
							fontSize: '22px',
							color: '#f5a97f',
							fontWeight: 300,
							letterSpacing: '0.02em',
						}}
					>
						{time || '--:-- --'}
					</div>
				</div>
			</div>

			{/* ── context menu ── */}
			{menu && (
				<div
					onClick={(e) => e.stopPropagation()}
					style={{
						position: 'fixed',
						top: menu.y,
						left: menu.x,
						background: '#313244',
						border: '1px solid #494d64',
						borderRadius: '8px',
						padding: '4px 0',
						minWidth: '210px',
						zIndex: 1000,
						fontFamily: 'JetBrains Mono, monospace',
						boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
					}}
				>
					<div
						onClick={() => {
							window.open('view-source:' + window.location.href)
							setMenu(null)
						}}
						style={mis}
						onMouseEnter={(e) => {
							e.currentTarget.style.background = 'rgba(237,135,150,0.1)'
							e.currentTarget.style.color = '#ed8796'
						}}
						onMouseLeave={(e) => {
							e.currentTarget.style.background = 'transparent'
							e.currentTarget.style.color = '#a5adcb'
						}}
					>
						view source
					</div>
					<div
						onClick={handleAmICool}
						style={mis}
						onMouseEnter={(e) => {
							e.currentTarget.style.background = 'rgba(237,135,150,0.1)'
							e.currentTarget.style.color = '#ed8796'
						}}
						onMouseLeave={(e) => {
							e.currentTarget.style.background = 'transparent'
							e.currentTarget.style.color = '#a5adcb'
						}}
					>
						am i cool yet?
					</div>
					<a
						href="https://cash.app/$tgrahamca"
						target="_blank"
						rel="noopener noreferrer"
						onClick={() => setMenu(null)}
						style={{ ...mis, display: 'block', textDecoration: 'none' }}
						onMouseEnter={(e) => {
							e.currentTarget.style.background = 'rgba(237,135,150,0.1)'
							e.currentTarget.style.color = '#ed8796'
						}}
						onMouseLeave={(e) => {
							e.currentTarget.style.background = 'transparent'
							e.currentTarget.style.color = '#a5adcb'
						}}
					>
						buy me a coffee
					</a>
					<div
						onClick={() => {
							setModal('hiring')
							setMenu(null)
						}}
						style={mis}
						onMouseEnter={(e) => {
							e.currentTarget.style.background = 'rgba(237,135,150,0.1)'
							e.currentTarget.style.color = '#ed8796'
						}}
						onMouseLeave={(e) => {
							e.currentTarget.style.background = 'transparent'
							e.currentTarget.style.color = '#a5adcb'
						}}
					>
						why aren't you hiring me?
					</div>
					<div style={{ height: '1px', background: '#494d64', margin: '4px 0' }} />
					<div
						style={{
							...mis,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'space-between',
						}}
						onMouseEnter={(e) => {
							e.currentTarget.style.background = 'rgba(237,135,150,0.1)'
							e.currentTarget.style.color = '#ed8796'
							setLinksOpen(true)
						}}
						onMouseLeave={(e) => {
							e.currentTarget.style.background = 'transparent'
							e.currentTarget.style.color = '#a5adcb'
						}}
					>
						<span>links</span>
						<span style={{ fontSize: '10px' }}>›</span>
					</div>
					{linksOpen && (
						<div style={{ paddingLeft: '0.5rem' }}>
							{[
								{
									label: 'linkedin',
									href: 'https://linkedin.com/in/tgrahamcodes',
									domain: 'linkedin.com',
								},
								{
									label: 'github',
									href: 'https://github.com/tgrahamcodes',
									domain: 'github.com',
								},
								{
									label: 'matrix',
									href: 'https://matrix.to/#/@tgrahamcodes:matrix.org',
									domain: 'matrix.org',
								},
								{
									label: 'hi@tgraham.dev',
									href: 'mailto:hi@tgraham.dev',
									domain: 'proton.me',
								},
								{ label: 'awesome links', href: '/awesome', domain: 'github.com' },
							].map((link) => (
								<a
									key={link.label}
									href={link.href}
									target={link.href.startsWith('/') ? '_self' : '_blank'}
									rel="noopener noreferrer"
									onClick={() => setMenu(null)}
									style={{
										...mis,
										display: 'flex',
										alignItems: 'center',
										gap: '8px',
										textDecoration: 'none',
									}}
									onMouseEnter={(e) => {
										e.currentTarget.style.background = 'rgba(237,135,150,0.1)'
										e.currentTarget.style.color = '#ed8796'
									}}
									onMouseLeave={(e) => {
										e.currentTarget.style.background = 'transparent'
										e.currentTarget.style.color = '#a5adcb'
									}}
								>
									<img
										src={`https://www.google.com/s2/favicons?domain=${link.domain}&sz=16`}
										alt=""
										width={14}
										height={14}
										style={{ borderRadius: '2px' }}
									/>
									{link.label}
								</a>
							))}
						</div>
					)}
					<div style={{ height: '2px', background: '#494d64', margin: '4px 0' }} />
					<a
						href="mailto:tomxgraham@pm.me"
						onClick={() => setMenu(null)}
						style={{ ...mis, display: 'block', textDecoration: 'none' }}
						onMouseEnter={(e) => {
							e.currentTarget.style.background = 'rgba(237,135,150,0.1)'
							e.currentTarget.style.color = '#ed8796'
						}}
						onMouseLeave={(e) => {
							e.currentTarget.style.background = 'transparent'
							e.currentTarget.style.color = '#a5adcb'
						}}
					>
						get in touch
					</a>
				</div>
			)}

			{/* ── hiring modal ── */}
			{modal === 'hiring' && (
				<div style={ov} onClick={() => setModal(null)}>
					<div
						style={{ ...bx, maxWidth: '420px', gap: '1rem' }}
						onClick={(e) => e.stopPropagation()}
					>
						<button
							onClick={() => setModal(null)}
							style={cl}
							onMouseEnter={(e) => (e.currentTarget.style.color = '#ed8796')}
							onMouseLeave={(e) => (e.currentTarget.style.color = '#6e738d')}
						>
							×
						</button>
						<div style={{ fontSize: '13px', color: '#8bd5ca', marginBottom: '0.5rem' }}>
							why aren't you hiring me?
						</div>
						{/* <div style={{ fontSize: '10px', color: '#6e738d', lineHeight: 1.8, borderBottom: '1px solid #494d64', paddingBottom: '0.75rem' }}>
              <div style={{ color: '#a5adcb', marginBottom: '0.35rem', fontSize: '9px', letterSpacing: '0.08em' }}>specs:</div>
              <div>height: <span style={{ color: '#cad3f5' }}>6'2"</span></div>
              <div>eyes: <span style={{ color: '#cad3f5' }}>brown</span></div>
              <div>ms cybersecurity: <span style={{ color: '#cad3f5' }}>wpi, founding cohort</span></div>
              <div>bs computer science: <span style={{ color: '#cad3f5' }}>wpi</span></div>
              <div>teaching: <span style={{ color: '#cad3f5' }}>5+ yrs cs, it & cyber</span></div>
              <div>exp: <span style={{ color: '#cad3f5' }}>3.5 yrs swe</span></div>
              <div>found sqli in prod: <span style={{ color: '#a6da95' }}>+$15k raise</span></div>
            </div> */}
						{hiringDone ? (
							<div
								style={{
									fontSize: '11px',
									color: '#a6da95',
									textAlign: 'center',
									padding: '0.5rem',
								}}
							>
								got it. i'll be waiting. 😂
							</div>
						) : (
							<>
								<input
									maxLength={64}
									value={hiringMsg}
									onChange={(e) => setHiringMsg(e.target.value)}
									placeholder="be honest..."
									style={{
										background: 'transparent',
										border: '1px solid #494d64',
										borderRadius: '6px',
										padding: '8px 12px',
										color: '#cad3f5',
										fontFamily: 'JetBrains Mono, monospace',
										fontSize: '11px',
										outline: 'none',
										width: '100%',
									}}
									onFocus={(e) => (e.currentTarget.style.borderColor = '#8bd5ca')}
									onBlur={(e) => (e.currentTarget.style.borderColor = '#494d64')}
								/>
								<div
									style={{
										fontSize: '9px',
										color: '#494d64',
										textAlign: 'right',
									}}
								>
									{hiringMsg.length}/64
								</div>
								<button
									onClick={submitHiring}
									style={{
										background: 'rgba(139,213,202,0.12)',
										border: '1px solid #8bd5ca',
										borderRadius: '6px',
										padding: '6px 16px',
										color: '#8bd5ca',
										fontFamily: 'JetBrains Mono, monospace',
										fontSize: '11px',
										cursor: 'pointer',
										alignSelf: 'flex-end',
									}}
									onMouseEnter={(e) =>
										(e.currentTarget.style.background = 'rgba(139,213,202,0.2)')
									}
									onMouseLeave={(e) =>
										(e.currentTarget.style.background =
											'rgba(139,213,202,0.12)')
									}
								>
									send it
								</button>
							</>
						)}
					</div>
				</div>
			)}

			<div
				style={{ display: 'none' }}
				dangerouslySetInnerHTML={{
					__html: `
        <!-- hey rapid7 👋 found this? cool. tgraham.dev/labs -->
        <!-- mitre: i live 40 mins away. just saying. -->
        <!-- crowdstrike: i know what you did in 2024 😂 -->
        <!-- mandiant: please. -->
      `,
				}}
			/>

			<style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
		</main>
	)
}

const mis: React.CSSProperties = {
	padding: '6px 14px',
	fontSize: '11px',
	color: '#a5adcb',
	cursor: 'pointer',
	transition: 'background 0.15s, color 0.15s',
	letterSpacing: '0.03em',
}
const ov: React.CSSProperties = {
	position: 'fixed',
	inset: 0,
	background: 'rgba(0,0,0,0.6)',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	zIndex: 2000,
	backdropFilter: 'blur(4px)',
}
const bx: React.CSSProperties = {
	background: '#313244',
	border: '1px solid #8bd5ca',
	borderRadius: '10px',
	padding: '1.5rem',
	position: 'relative',
	display: 'flex',
	flexDirection: 'column',
	gap: '0.75rem',
	maxWidth: '340px',
	width: '90%',
}
const cl: React.CSSProperties = {
	position: 'absolute',
	top: '0.75rem',
	right: '0.75rem',
	background: 'none',
	border: 'none',
	color: '#6e738d',
	fontSize: '18px',
	cursor: 'pointer',
	fontFamily: 'JetBrains Mono, monospace',
	lineHeight: 1,
	padding: 0,
	transition: 'color 0.2s',
}

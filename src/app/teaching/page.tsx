'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

const MARKERS = [
	{ name: 'red', color: '#ed8796' },
	{ name: 'peach', color: '#f5a97f' },
	{ name: 'yellow', color: '#eed49f' },
	{ name: 'green', color: '#a6da95' },
	{ name: 'teal', color: '#8bd5ca' },
	{ name: 'blue', color: '#8aadf4' },
	{ name: 'mauve', color: '#c6a0f6' },
	{ name: 'lavender', color: '#b7bdf8' },
]

const STORAGE_KEY = 'tgraham-whiteboard-v1'
const BOARD_W = 700
const BOARD_H = 420

export default function Teaching() {
	const canvasRef = useRef<HTMLCanvasElement>(null)
	const [color, setColor] = useState('#8bd5ca')
	const [eraser, setEraser] = useState(false)
	const [drawing, setDrawing] = useState(false)
	const lastPos = useRef<{ x: number; y: number } | null>(null)
	const eraseCount = useRef(0)

	useEffect(() => {
		const canvas = canvasRef.current
		if (!canvas) return
		const ctx = canvas.getContext('2d')
		if (!ctx) return
		ctx.fillStyle = '#f8f8f2'
		ctx.fillRect(0, 0, BOARD_W, BOARD_H)
		const saved = localStorage.getItem(STORAGE_KEY)
		if (saved) {
			const img = new Image()
			img.onload = () => ctx.drawImage(img, 0, 0)
			img.src = saved
		}
	}, [])

	const saveBoard = () => {
		const canvas = canvasRef.current
		if (!canvas) return
		localStorage.setItem(STORAGE_KEY, canvas.toDataURL())
	}

	const getPos = (e: React.MouseEvent<HTMLCanvasElement>) => {
		const canvas = canvasRef.current
		if (!canvas) return null
		const rect = canvas.getBoundingClientRect()
		const scaleX = BOARD_W / rect.width
		const scaleY = BOARD_H / rect.height
		return {
			x: (e.clientX - rect.left) * scaleX,
			y: (e.clientY - rect.top) * scaleY,
		}
	}

	const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
		if (!drawing) return
		const canvas = canvasRef.current
		const ctx = canvas?.getContext('2d')
		if (!ctx || !canvas) return
		const pos = getPos(e)
		if (!pos || !lastPos.current) {
			lastPos.current = pos
			return
		}
		ctx.beginPath()
		ctx.moveTo(lastPos.current.x, lastPos.current.y)
		ctx.lineTo(pos.x, pos.y)
		if (eraser) {
			eraseCount.current += 1
			const opacity = eraseCount.current % 3 === 0 ? 1 : 0.35
			ctx.strokeStyle = `rgba(248,248,242,${opacity})`
			ctx.lineWidth = 28
			ctx.lineCap = 'round'
			ctx.shadowBlur = eraseCount.current % 3 === 0 ? 0 : 8
			ctx.shadowColor = 'rgba(248,248,242,0.5)'
		} else {
			ctx.strokeStyle = color
			ctx.lineWidth = 3
			ctx.lineCap = 'round'
			ctx.lineJoin = 'round'
			ctx.shadowBlur = 0
		}
		ctx.stroke()
		lastPos.current = pos
		saveBoard()
	}

	const startDraw = (e: React.MouseEvent<HTMLCanvasElement>) => {
		setDrawing(true)
		lastPos.current = getPos(e)
		eraseCount.current = 0
	}

	const stopDraw = () => {
		setDrawing(false)
		lastPos.current = null
		eraseCount.current = 0
	}

	return (
		<main
			style={{
				background: 'transparent',
				minHeight: '100vh',
				fontFamily: 'JetBrains Mono, monospace',
				padding: '2rem',
			}}
		>
			{/* breadcrumb */}
			<div
				style={{
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					marginBottom: '2rem',
				}}
			>
				<div style={{ display: 'flex', alignItems: 'center', fontSize: '13px' }}>
					<Link
						href="/"
						style={{ color: '#8bd5ca', textDecoration: 'none' }}
						onMouseEnter={(e) => (e.currentTarget.style.color = '#a6da95')}
						onMouseLeave={(e) => (e.currentTarget.style.color = '#8bd5ca')}
					>
						~/tgraham
					</Link>
					<span style={{ color: '#a6da95' }}>/teaching</span>
				</div>
				<Link
					href="/"
					style={{
						fontSize: '13px',
						color: '#6e738d',
						textDecoration: 'none',
						transition: 'color 0.2s',
					}}
					onMouseEnter={(e) => (e.currentTarget.style.color = '#8bd5ca')}
					onMouseLeave={(e) => (e.currentTarget.style.color = '#6e738d')}
				>
					$ cd
				</Link>
			</div>

			{/* bio */}
			<div style={{ marginBottom: '2rem', maxWidth: '600px' }}>
				<div
					style={{
						fontSize: '11px',
						color: '#8bd5ca',
						marginBottom: '0.35rem',
						letterSpacing: '0.06em',
					}}
				>
					5+ years teaching
				</div>
				<div style={{ fontSize: '13px', color: '#a5adcb', lineHeight: 1.7 }}>
					cs, information technology, and cybersecurity. part time, but the students were
					full time confused. leave something on the board — it's shared. everyone sees
					it.
				</div>
			</div>

			{/* whiteboard + markers */}
			<div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
				{/* whiteboard with outset frame */}
				<div
					style={{
						flex: 1,
						maxWidth: `${BOARD_W}px`,
						background: '#c8b89a',
						padding: '12px',
						borderRadius: '4px',
						border: '6px outset #a0896e',
						boxShadow: '4px 4px 16px rgba(0,0,0,0.5), inset 0 0 6px rgba(0,0,0,0.2)',
					}}
				>
					{/* tray at bottom */}
					<div
						style={{
							background: '#f8f8f2',
							borderRadius: '2px',
							overflow: 'hidden',
							boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.15)',
						}}
					>
						<canvas
							ref={canvasRef}
							width={BOARD_W}
							height={BOARD_H}
							style={{
								display: 'block',
								width: '100%',
								cursor: eraser ? 'cell' : 'crosshair',
							}}
							onMouseDown={startDraw}
							onMouseMove={draw}
							onMouseUp={stopDraw}
							onMouseLeave={stopDraw}
						/>
					</div>
					{/* chalk tray */}
					<div
						style={{
							height: '10px',
							background: '#b8a28a',
							borderTop: '2px solid #a0896e',
							marginTop: '2px',
							borderRadius: '0 0 2px 2px',
						}}
					/>
				</div>

				{/* marker jar + eraser */}
				<div
					style={{
						display: 'flex',
						flexDirection: 'column',
						alignItems: 'center',
						gap: '0.5rem',
					}}
				>
					<div
						style={{
							background: '#313244',
							border: '1px solid #494d64',
							borderRadius: '8px',
							padding: '0.75rem 0.5rem',
							display: 'flex',
							flexDirection: 'column',
							gap: '0.5rem',
							alignItems: 'center',
						}}
					>
						<div
							style={{
								fontSize: '9px',
								color: '#6e738d',
								letterSpacing: '0.06em',
								marginBottom: '0.25rem',
							}}
						>
							markers
						</div>
						{MARKERS.map((m) => (
							<button
								key={m.name}
								onClick={() => {
									setColor(m.color)
									setEraser(false)
								}}
								title={m.name}
								style={{
									width: '28px',
									height: '28px',
									borderRadius: '50%',
									background: m.color,
									border:
										color === m.color && !eraser
											? '2px solid #cad3f5'
											: '2px solid transparent',
									cursor: 'pointer',
									transition: 'transform 0.15s, border 0.15s',
									transform:
										color === m.color && !eraser ? 'scale(1.2)' : 'scale(1)',
									boxShadow:
										color === m.color && !eraser
											? `0 0 8px ${m.color}`
											: 'none',
								}}
								onMouseEnter={(e) =>
									(e.currentTarget.style.transform = 'scale(1.15)')
								}
								onMouseLeave={(e) =>
									(e.currentTarget.style.transform =
										color === m.color && !eraser ? 'scale(1.2)' : 'scale(1)')
								}
							/>
						))}
					</div>

					<button
						onClick={() => setEraser(true)}
						title="eraser (takes a few passes...)"
						style={{
							width: '40px',
							height: '40px',
							background: eraser ? 'rgba(245,169,127,0.2)' : '#313244',
							border: eraser ? '2px solid #f5a97f' : '2px solid #494d64',
							borderRadius: '8px',
							cursor: 'pointer',
							fontSize: '18px',
							transition: 'all 0.15s',
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
						}}
						onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#f5a97f')}
						onMouseLeave={(e) =>
							(e.currentTarget.style.borderColor = eraser ? '#f5a97f' : '#494d64')
						}
					>
						🧹
					</button>

					<div
						style={{
							fontSize: '8px',
							color: '#494d64',
							textAlign: 'center',
							maxWidth: '50px',
							lineHeight: 1.4,
						}}
					>
						takes a few passes
					</div>
				</div>
			</div>
		</main>
	)
}

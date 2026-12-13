'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = ['about', 'projects', 'labs', 'blog', 'resumes', 'contact']

export default function Nav() {
	const pathname = usePathname()

	return (
		<nav className="flex items-center justify-between px-10 py-5 border-b border-[#1e2130]">
			<Link
				href="/"
				className="font-[var(--font-mono)] text-sm text-[#00c2a8] tracking-wide hover:text-[#00d4b8] transition-colors"
			>
				~/tgraham
			</Link>
			<div className="flex gap-7">
				{links.map((link) => (
					<Link
						key={link}
						href={`/${link}`}
						className={`font-[var(--font-mono)] text-xs tracking-wider transition-colors ${
							pathname === `/${link}`
								? 'text-[#e8eaf0]'
								: 'text-[#6b7280] hover:text-[#e8eaf0]'
						}`}
					>
						{link}
					</Link>
				))}
			</div>
		</nav>
	)
}

export default function Home() {
	return (
		<main className="min-h-screen bg-[#0d0f14] font-[var(--font-syne)] text-[#e8eaf0]">
			{/* Nav */}
			<nav className="flex items-center justify-between border-b border-[#1e2130] px-10 py-5">
				<span className="text-sm font-[var(--font-mono)] tracking-wide text-[#00c2a8]">
					~/tgraham
				</span>
				<div className="flex gap-7">
					{['about', 'projects', 'labs', 'blog', 'resume', 'contact'].map((link) => (
						<a
							key={link}
							href={`/${link}`}
							className="text-xs font-[var(--font-mono)] tracking-wider text-[#6b7280] transition-colors hover:text-[#e8eaf0]"
						>
							{link}
						</a>
					))}
				</div>
			</nav>

			{/* Hero */}
			<section className="relative px-10 pt-20 pb-16">
				{/* Side annotations */}
				<div className="absolute top-20 right-10 hidden text-xs leading-8 font-[var(--font-mono)] text-[#1e2130] select-none lg:block">
					<p>// appsec</p>
					<p>// full-stack</p>
					<p>// wpi ms</p>
					<p>// remote only</p>
				</div>

				{/* Available badge */}
				<div className="mb-7 inline-flex items-center gap-2 rounded border border-[#00c2a820] bg-[#00c2a808] px-3 py-1.5 text-xs font-[var(--font-mono)] text-[#00c2a8]">
					<span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#00c2a8]" />
					available for work
				</div>

				<h1 className="mb-2 text-6xl leading-[1.05] font-extrabold tracking-tight">
					Security-Minded
					<br />
					<span className="text-[#00c2a8]">Developer.</span>
				</h1>
				<h2 className="mb-6 text-6xl leading-[1.05] font-extrabold tracking-tight text-[#3a3f52]">
					Builder of Things.
				</h2>

				<p className="mb-10 max-w-lg text-base leading-relaxed text-[#6b7280]">
					Full-stack engineer pivoting to{' '}
					<span className="text-[#a0a8c0]">application security</span>. MS Cybersecurity
					from WPI. I write code and then find ways to break it.
				</p>

				<div className="flex gap-3">
					<a
						href="/labs"
						className="rounded bg-[#00c2a8] px-6 py-3 text-sm font-[var(--font-mono)] font-bold text-[#0d0f14] transition-colors hover:bg-[#00d4b8]"
					>
						view labs →
					</a>
					<a
						href="/resume"
						className="rounded border border-[#1e2130] px-6 py-3 text-sm font-[var(--font-mono)] text-[#a0a8c0] transition-colors hover:border-[#3a3f52]"
					>
						resume.pdf
					</a>
				</div>
			</section>

			{/* Stats */}
			<div className="mx-10 grid grid-cols-3 overflow-hidden rounded-lg border border-[#1e2130]">
				{[
					{ num: '3.5 yrs', label: '// dev experience' },
					{ num: 'MS + BS', label: '// wpi degrees' },
					{ num: 'AppSec', label: '// target role' },
				].map((stat, i) => (
					<div
						key={i}
						className="border-r border-[#1e2130] bg-[#0d0f14] px-6 py-5 last:border-r-0"
					>
						<p className="mb-1 text-xl font-[var(--font-mono)] font-bold text-[#f0f2f8]">
							{stat.num}
						</p>
						<p className="text-xs font-[var(--font-mono)] text-[#4b5268]">
							{stat.label}
						</p>
					</div>
				))}
			</div>
		</main>
	)
}

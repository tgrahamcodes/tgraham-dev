import type { Metadata } from 'next'
import { JetBrains_Mono, Syne } from 'next/font/google'
import './globals.css'

const syne = Syne({
	subsets: ['latin'],
	variable: '--font-syne',
	weight: ['400', '500', '700', '800'],
})

const jetbrainsMono = JetBrains_Mono({
	subsets: ['latin'],
	variable: '--font-mono',
	weight: ['400', '500', '700'],
})

export const metadata: Metadata = {
	title: 'Tom Graham | AppSec & Full-Stack',
	description: 'Security-minded developer. MS Cybersecurity, WPI. Building and breaking things.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en">
			<body className={`${syne.variable} ${jetbrainsMono.variable} antialiased`}>
				{children}
			</body>
		</html>
	)
}

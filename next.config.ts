import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
	devIndicators: false,
	allowedDevOrigins: ['http://localhost:3000', '192.168.8.184'],
	async headers() {
		return [
			{
				source: '/:path*',
				headers: [
					{
						key: 'Strict-Transport-Security',
						value: 'max-age=63072000; includeSubDomains', // add '; preload' once stable
					},
				],
			},
		]
	},
}

export default nextConfig

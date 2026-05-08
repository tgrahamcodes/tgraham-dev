import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  devIndicators: false,
  allowedDevOrigins: ['http://localhost:3000', '192.168.8.118'],
}

export default nextConfig
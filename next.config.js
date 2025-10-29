/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  images: {
    domains: [],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
}

module.exports = nextConfig


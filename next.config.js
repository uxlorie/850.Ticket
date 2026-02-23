/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['images.unsplash.com'],
  },
  async redirects() {
    return [
      { source: '/admin/database', destination: '/admin', permanent: true },
    ]
  },
}

module.exports = nextConfig

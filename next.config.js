/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
    // Fallback for older Next.js versions
    domains: [
      'localhost',
      'images-platform.99static.com',
      '99designs-contests-attachments.s3.amazonaws.com',
    ],
  },
}

module.exports = nextConfig


/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    serverComponentsExternalPackages: ['firebase-admin', '@google-cloud/firestore', 'google-gax'],
    outputFileTracingIncludes: {
      '/': ['./node_modules/lru-cache/dist/esm/**/*'],
      '/**': ['./node_modules/lru-cache/dist/esm/**/*'],
    },
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.printful.com',
      },
      {
        protocol: 'https',
        hostname: 'files.cdn.printful.com',
      },
      {
        protocol: 'https',
        hostname: 'files.printful.com',
      },
      {
        protocol: 'https',
        hostname: '**.printify.com',
      },
      {
        protocol: 'https',
        hostname: 'images.printify.com',
      },
      {
        protocol: 'https',
        hostname: 'images-api.printify.com',
      },
      {
        protocol: 'https',
        hostname: '**.amazonaws.com',
      },
      {
        protocol: 'https',
        hostname: '**.cloudfront.net',
      },
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/dailyedge/privacy",
        destination: "/privacy/dailyedge",
      },
      {
        source: "/dailyedge/terms",
        destination: "/policies/dailyedge",
      },
      {
        source: "/dailyedge/deleteuser",
        destination: "/deleteuser",
      },
    ]
  },
}

export default nextConfig

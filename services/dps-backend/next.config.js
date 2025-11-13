/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  
  // API-only configuration
  output: 'standalone',
  
  // Only compile API routes, exclude frontend components  
  pageExtensions: ['ts', 'tsx'],
  
  // Disable image optimization (API-only)
  images: {
    unoptimized: true
  }
}

module.exports = nextConfig
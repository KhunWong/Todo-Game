/** @type {import('next').NextConfig} */
const nextConfig = {
  // Every piece of state lives in the browser, so the app ships as a plain static site.
  output: 'export',
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig

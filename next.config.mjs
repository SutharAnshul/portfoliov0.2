/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  /* The two BundleBox records are finished pages of their own, kept whole in
     public/work. Next does not serve a folder's index.html at the folder's URL,
     so it is pointed at them here, ahead of app/work/[slug]. */
  async rewrites() {
    return {
      beforeFiles: ['bundlebox-website', 'bundlebox-consumer-app'].map((slug) => ({
        source: `/work/${slug}`,
        destination: `/work/${slug}/index.html`,
      })),
    }
  },
}

export default nextConfig

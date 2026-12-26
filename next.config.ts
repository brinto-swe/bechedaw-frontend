import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  async rewrites() {
    // Keep Better Auth cookies on the frontend origin, including dashboard requests.
    const backend = process.env.NETLIFY === "true"
      ? "https://bechedaw-sooty.vercel.app"
      : process.env.BECHEDAW_API_ORIGIN

    if (!backend) return []
    return [{ source: "/api/:path*", destination: `${backend}/api/:path*` }]
  },
}

export default nextConfig

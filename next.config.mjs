/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Reduce parallel workers to lower peak RAM during `next build`
  experimental: {
    workerThreads: false,
    cpus: 1,
  },
};

export default nextConfig;

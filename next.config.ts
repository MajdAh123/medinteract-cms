// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  reactStrictMode: true,
  trailingSlash: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    domains: [
      "localhost",
      "medcon.ae",
    ],
    minimumCacheTTL: 60,
    unoptimized: true,
  },
  // basePath: "/cms-medinteract",
  // assetPrefix: "/cms-medinteract",
  

  
};

export default nextConfig;

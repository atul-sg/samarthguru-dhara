import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: { unoptimized: true },
  // Old hash-style addresses (#about-us) are handled client-side; these keep the friendly aliases.
  async redirects() {
    return [
      { source: "/contact", destination: "/ashrams", permanent: true },
      { source: "/dhyan-kendras", destination: "/centres", permanent: true },
      { source: "/sahaj-yoga-path", destination: "/sahaj-yoga", permanent: true },
    ];
  },
};

export default nextConfig;

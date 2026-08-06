import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/tools/core-web-vitals-checker",
        destination: "/tools/website-speed-test",
        permanent: true,
      },
      {
        source: "/tools/mobile-friendly-checker",
        destination: "/tools/website-speed-test",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;

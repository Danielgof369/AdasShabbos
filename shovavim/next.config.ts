import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This app lives inside the Elul repo but is fully independent of it.
  turbopack: { root: __dirname },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Personal links carry a token in the URL; never leak it to other sites.
          { key: "Referrer-Policy", value: "same-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};

export default nextConfig;

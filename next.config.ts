import type { NextConfig } from "next";
import { withEve } from "eve/next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  turbopack: {
    root: process.cwd(),
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "eve.axiomid.app",
          },
        ],
        destination: "https://pai.axiomid.app/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              "frame-ancestors 'self' https://axiomid.app https://www.axiomid.app https://*.axiomid.app https://*.pinet.com https://*.minepi.com",
          },
        ],
      },
    ];
  },
};

export default withEve(nextConfig);

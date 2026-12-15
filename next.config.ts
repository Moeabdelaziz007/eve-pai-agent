import type { NextConfig } from "next";
import { withEve } from "eve/next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  turbopack: {
    root: process.cwd(),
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

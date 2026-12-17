import type { NextConfig } from "next";

const nextConfig: NextConfig = {
   experimental:{
       serverActions: {
          bodySizeLimit: '3mb',
       },
   },
   async headers() {
    return [
      {
        source: "/login",
        headers: [{ key: "Cache-Control", value: "no-store" }],
      },
      {
        source: "/register",
        headers: [{ key: "Cache-Control", value: "no-store" }],
      },
    ];
  },
}

export default nextConfig;
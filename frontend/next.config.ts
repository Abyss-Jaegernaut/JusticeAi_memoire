import type { NextConfig } from "next";

// L'API Django tourne a part (backend/). Le navigateur ne parle qu'a Next :
// /api/v1/* est relaye vers Django, ce qui evite tout reglage CORS.
const API_URL = process.env.API_URL ?? "http://127.0.0.1:8000";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    return [{ source: "/api/v1/:path*", destination: `${API_URL}/api/v1/:path*` }];
  },
};

export default nextConfig;
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep database and authenticated routes request-time rendered.
  // Cache Components is intentionally disabled: these routes use cookies and force-dynamic.
  cacheComponents: false,
  poweredByHeader: false,
};

export default nextConfig;

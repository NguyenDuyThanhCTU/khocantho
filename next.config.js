/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // Keep ISR caching while disabling HTML ETag revalidation behind the proxy.
  generateEtags: false,
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "Strict-Transport-Security", value: "max-age=86400" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
      ],
    }];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "dashboard.dnaagency.com.vn", port: "", pathname: "/api/public/media/**" },
      { protocol: "https", hostname: "api.dnaagency.com.vn", port: "", pathname: "/api/public/media/**" },
    ],
  },
  async redirects() {
    return [{ source: "/blogs", destination: "/chuyen-muc", permanent: true }];
  },
};

module.exports = nextConfig;

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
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

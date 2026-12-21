/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  async redirects() {
    return [{ source: "/blogs", destination: "/chuyen-muc", permanent: true }];
  },
};

module.exports = nextConfig;

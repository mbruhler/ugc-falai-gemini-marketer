/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/outputs/:path*',
        destination: '/api/files/:path*',
      },
    ];
  },
};

export default nextConfig;

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true
  },
  images: {
    // Allow loading images from local public/ and data URLs
    remotePatterns: []
  }
};

export default nextConfig;


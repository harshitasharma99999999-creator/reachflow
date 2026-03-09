/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Removed 'output: export' — Vercel handles server-side rendering + API routes natively
  images: { unoptimized: true },
};

export default nextConfig;

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  outputFileTracingIncludes: {
    "/email-triage": ["./public/email-triage/index.html"],
  },
};
export default nextConfig;

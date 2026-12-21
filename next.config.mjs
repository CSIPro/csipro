// The CMS this site reads from, so its images load when it isn't the production
// one (e.g. http://localhost:3000 while developing).
const cmsUrl = new URL(
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000",
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["geist"],
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Dev only: the data toggle's fixture images (src/dev/fixtures.ts) are files
  // from /public, served where the CMS serves its media.
  async rewrites() {
    if (process.env.NODE_ENV !== "development") return [];
    return [{ source: "/api/media/fixtures/:path*", destination: "/:path*" }];
  },
  images: {
    remotePatterns: [
      {
        protocol: cmsUrl.protocol.replace(":", ""),
        hostname: cmsUrl.hostname,
        port: cmsUrl.port,
        pathname: "/api/media/**",
      },
      {
        protocol: "https",
        hostname: "admin.csipro.isi.unison.mx",
        port: "",
        pathname: "/api/media/**",
      },
      {
        protocol: "https",
        hostname: "admin.csipro.isi.unison.mx",
        port: "",
        pathname: "/media/**",
      },
    ],
  },
};

export default nextConfig;

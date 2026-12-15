import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Put the (small, Tailwind) stylesheet in the HTML so it doesn't block the first paint.
  experimental: { inlineCss: true },
  transpilePackages: ["@nh/ui", "@nh/db"],
  // PGlite (local/test database) ships WebAssembly and data files; load it from node_modules.
  serverExternalPackages: ["@electric-sql/pglite"],
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 70, 72, 75],
    // Project photos uploaded to Vercel Blob.
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
  // Unlisted project pages (PROJECTS_UNLISTED=1): tell every crawler not to index or follow them,
  // on top of the noindex meta tag.
  async headers() {
    if (process.env.PROJECTS_UNLISTED !== "1") return [];
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }];
    return ["/projects", "/projects/:path*", "/developers/:path*"].map((source) => ({ source, headers: noindex }));
  },
  // Calculators moved from /tools to /calculators (better search match); keep old links working.
  async redirects() {
    return [
      { source: "/tools", destination: "/calculators", permanent: true },
      { source: "/tools/:slug", destination: "/calculators/:slug", permanent: true },
    ];
  },
};

/**
 * Build Velite content before Next.js compiles (and watch it in dev).
 * Velite runs with `strict: true`, so a schema error fails the build.
 */
export default async function config(phase: string): Promise<NextConfig> {
  const isDev = phase === "phase-development-server";
  const isBuild = phase === "phase-production-build";
  if ((isDev || isBuild) && !process.env.VELITE_STARTED) {
    process.env.VELITE_STARTED = "1";
    const { build } = await import("velite");
    await build({ watch: isDev, clean: !isDev });
  }
  // A local PGlite database (tests, local runs) can be opened by only one process: render pages in
  // one worker instead of several. Production uses Neon and builds in parallel as usual.
  if (process.env.DATABASE_URL?.startsWith("pglite:")) {
    return { ...nextConfig, experimental: { ...nextConfig.experimental, cpus: 1 } };
  }
  return nextConfig;
}

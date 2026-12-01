import type { NextConfig } from "next";

// Same var server.mjs uses for /api proxying — one knob for both.
// (BACKEND_ORIGIN kept as a legacy alias.) Rewrites are baked into the build,
// so this must be present when the frontend service builds.
const backendOrigin =
  process.env.BACKEND_URL ?? process.env.BACKEND_ORIGIN ?? "http://localhost:3000";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    // Security upgrades are opted into explicitly, via `next upgrade --agent`.
    agentUpgrade: "security",
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Same-origin API proxy. In production, server.mjs relays /api/** to the
  // backend before Next sees the request; on Vercel this rewrite does the same
  // job at the edge. It catches the backend's root-level routes (/chat, /todos,
  // /experts, /posts, /health, …) in BOTH dev (`next dev`) and prod: anything
  // that is not a frontend page/static asset is proxied to the backend, so the
  // browser only ever talks to THIS origin — auth/session cookies stay
  // first-party (survive third-party-cookie blocking) and CORS is not involved.
  // Realtime chat no longer needs a WebSocket proxy: browsers connect straight
  // to Ably using a token fetched through this same proxy.
  async rewrites() {
    return {
      fallback: [
        {
          source: "/:path*",
          destination: `${backendOrigin}/:path*`,
        },
      ],
    };
  },
};

export default nextConfig;

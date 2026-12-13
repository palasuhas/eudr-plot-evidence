/**
 * PURPOSE
 *
 *   How the app is built and what every page tells the browser. Four of those instructions keep a
 *   visitor safe: the app cannot be shown inside another site to trick a click, a file's type is
 *   never guessed, a site a visitor leaves for learns only our address, and no script gets the
 *   camera, microphone or location.
 *
 * SUMMARY
 *
 *   - Sends the four safety headers on every address, copied from Odyss.
 *   - Never says which framework built the site.
 *   - The per-request script policy is not here; it needs a fresh value per request (task 4).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   headers()
 *     Copied from Odyss's next.config.ts (plan 2, task 3). Location is refused too: the app takes a
 *     typed coordinate, never the device's position.
 *   poweredByHeader
 *     `X-Powered-By: Next.js` only tells an attacker which framework's known flaws to try.
 *   cacheComponents, partialPrefetching, turbopack
 *     From the project's scaffold; Tailwind's loader runs through turbopack.
 *   reactCompiler
 *     The React Compiler, through babel-plugin-react-compiler, on every file with JSX or hooks
 *     (plan 13, task 6; owner's decision P13D-2). It does the memoising useMemo, useCallback and memo did by hand.
 *     scripts/react-compiler.test.mjs names each component it leaves out, and why.
 *
 * → scripts/headers.test.mjs
 * → docs/plans/2-scaffold/scaffold.md
 */
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactCompiler: true,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "globals.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;

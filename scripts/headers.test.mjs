/**
 * PURPOSE
 *
 *   Every page tells the browser four things that keep a visitor safe: never show this site
 *   inside another one, never guess a file's type, tell other sites only our address when
 *   someone leaves for them, and never hand a script the camera, microphone or location. This
 *   makes sure none of the four quietly disappears.
 *
 * SUMMARY
 *
 *   - Reads the headers the app's config sets for every address.
 *   - Fails if any of the four is missing or weakened.
 *   - Fails if a response would name the framework the site is built on.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   the config, not a server
 *     `headers()` is a pure function of nothing, so reading it is the same claim as asking a
 *     server, without a build. The script policy is per request and lives in src/proxy.ts, so
 *     it is not here.
 *   EXPECTED
 *     The values in next.config.ts, written again on purpose: a test that read them back from
 *     the file it checks would pass on any value.
 *
 * → ../next.config.ts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import nextConfig from "../next.config.ts";

const EXPECTED = {
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

test("every address carries the four safety headers", async () => {
  const rules = await nextConfig.headers();
  const all = rules.find((rule) => rule.source === "/:path*");
  assert.ok(all, "no header rule covers every address");
  const set = Object.fromEntries(all.headers.map(({ key, value }) => [key, value]));
  for (const [key, value] of Object.entries(EXPECTED)) {
    assert.equal(set[key], value, `${key} is missing or changed`);
  }
});

test("no response names the framework", () => {
  // Next sends `X-Powered-By: Next.js` unless told not to. → ../next.config.ts
  assert.equal(nextConfig.poweredByHeader, false, "X-Powered-By would be sent");
});

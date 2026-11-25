/**
 * PURPOSE
 *
 *   A measurement claims it was taken in a fresh browser against a fresh server. If a leftover
 *   one from a crashed run is still holding the port, the claim is false and nothing on screen
 *   says so. This check proves the browser tool refuses a port that something else answers on.
 *
 * SUMMARY
 *
 *   - Occupies a port, then asks the server half and the browser half to use it.
 *   - Both must refuse. Opens no browser.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   withChrome
 *     Had no guard at first. On 2026-09-16, on the project this came from, a headless Chrome
 *     held port 9334 from the day before, and a verification run attached to it rather than to
 *     the instance it had spawned. The numbers were right; the claim of a fresh browser was not.
 *   headless
 *     The worse half: it has no window, and only a process list finds one still running.
 *
 * → ./shoot.mjs
 * → ../docs/decisions/process.md#a-browser-number-is-only-as-fresh-as-the-server-under-it
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";

import { withChrome, withServer } from "./shoot.mjs";

/** A listener on `port`, closed when the callback is done. */
async function squatting(port, run) {
  const server = createServer((_, response) => response.end("{}"));
  await new Promise((resolve) => server.listen(port, "127.0.0.1", resolve));
  try {
    return await run();
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

/* High and odd, so this test never collides with the 3100 and 9333 the drivers use. */
const PORT = 9871;

test("withChrome refuses a debugging port that already answers", async () => {
  await squatting(PORT, async () => {
    let drove = false;
    await assert.rejects(
      () => withChrome(async () => { drove = true }, { port: PORT }),
      /already answering on 9871.*headless Chrome/s,
      "withChrome attached to whatever was on the port instead of refusing it",
    );
    assert.equal(drove, false, "the driver ran against a browser this run did not start");
  });
});

test("withServer refuses a port that already answers", async () => {
  await squatting(PORT, async () => {
    let drove = false;
    await assert.rejects(
      () => withServer(async () => { drove = true }, { port: PORT }),
      /already answering on 9871.*server/s,
      "withServer connected to whatever was on the port instead of refusing it",
    );
    assert.equal(drove, false, "the driver ran against a server this run did not start");
  });
});

test("withServer refuses a port that is not a whole number, before any shell sees it", async () => {
  let drove = false;
  await assert.rejects(
    () => withServer(async () => { drove = true }, { port: "3100 & echo reached" }),
    /whole number from 1 to 65535/,
    "withServer passed a port that is not a number on to the shell",
  );
  assert.equal(drove, false, "the driver ran on a port that is not a number");
});

// There is no check that a *free* port is allowed through: the only way to prove it is to launch a
// browser, and `npm test` does not open browsers. Every driver script under scripts/ proves it each
// time it runs.

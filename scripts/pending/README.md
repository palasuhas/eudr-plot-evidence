# Checks waiting for the design

**Purpose.** This check keeps the app's motion consistent: every animation timing must come from one
set, and reduced motion must be honoured. It can only run once the design has written the app's
motion tokens, so it waits here, where `npm test` does not run it.

**Summary.**

- `motion.test.mjs` keeps every duration and curve in the stylesheet, and checks reduced motion.
- Its partner, the contrast check, moved to `scripts/` on 2026-11-13 (plan 2, task 5), once the page
  shell wrote the colour tokens.
- Tried against the stylesheet that day, the motion check failed five of its eight tests: the app has
  no durations, curve or keyframes yet, and choosing them is the design's job.

## Moving it back

Its paths are written for this folder, one level deeper than `scripts/`. Moving it back means
changing `../../` to `../` in its `STYLESHEET` and `SOURCE_DIR` values and in its header's `→`
links. Then fill in its `CONFIGURE` block from the tokens that exist, and run `npm test`.

The reason it waits is in
[`installation.md`](../../docs/archive/claude-context-kit-2026-11-02/installation.md#the-theme-checks-wait-in-scriptspending).

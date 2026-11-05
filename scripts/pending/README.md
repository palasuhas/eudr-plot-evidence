# Checks waiting for the design

**Purpose.** These two checks keep the app readable and its motion consistent: text must stand out
from its background, and every animation timing must come from one set. They can only run once the
design has written the app's colour and motion tokens, so they wait here, where `npm test` does not
run them.

**Summary.**

- `contrast.test.mjs` holds every text colour to the WCAG AA contrast floor, in light and dark.
- `motion.test.mjs` keeps every duration and curve in the stylesheet, and checks reduced motion.
- When the design's stylesheet lands, move both back to `scripts/` and configure their lists.

## Moving them back

Their paths are written for this folder, one level deeper than `scripts/`. Moving them back means
changing `../../` to `../` in each file's `STYLESHEET` and `SOURCE_DIR` value and in its header's `→`
links. Then fill in each file's `CONFIGURE` block from the tokens that exist, and run `npm test`.

The reason they wait is in
[`installation.md`](../../docs/archive/claude-context-kit-2026-11-02/installation.md#the-theme-checks-wait-in-scriptspending).

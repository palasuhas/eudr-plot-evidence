# Checks waiting for the design

**Purpose.** This folder holds checks that cannot run until the design has written what they test.
`npm test` does not run anything here.

**Summary.**

- **Nothing waits here now.** Both theme checks have moved back to `scripts/`.
- The contrast check moved on 2026-11-13 (plan 2, task 5), once the page shell wrote the colour
  tokens.
- The motion check moved on 2026-11-16 (plan 5, task 2), once the design wrote its four lengths,
  two curves and one entrance. It now also fails on a fifth length.

## Moving a check here, or back

A check here has paths written one level deeper than `scripts/`. Moving it back means changing
`../../` to `../` in its paths and its header's `→` links, filling in its `CONFIGURE` block from the
tokens that exist, and running `npm test`.

The reason checks waited here is in
[`installation.md`](../../docs/archive/claude-context-kit-2026-11-02/installation.md#the-theme-checks-wait-in-scriptspending).

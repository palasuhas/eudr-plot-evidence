# Free libraries and resources, checked for plan 5

*Researched 2026-11-16 for [plan 5](interface.md). Informational only, not legal advice. Licences,
dates and browser support are a one-day snapshot.*

**Purpose.** Plan 5 first said "no new package" without testing it. The owner asked that the free
libraries and resources be checked thoroughly, so this page goes through them one at a time against
this app: its Next.js, React and Tailwind versions, its strict script policy, and the project's five
checks for any new package. It replaces, for this app, the verdicts in
[`UI_LIBRARIES_AND_REDESIGN_RESEARCH_V2.md`](../../reference/UI_LIBRARIES_AND_REDESIGN_RESEARCH_V2.md),
which was written for a different app.

**Summary.**

- **No runtime package is needed.** Every control the plan lists can be built on what browsers
  already ship, and the installed Next.js and React already carry page transitions and font hosting.
- **One development-only package is worth adding:** `axe-core`, an automatic accessibility checker,
  run inside the project's sealed headless Chrome. Hand-built controls are where accessibility slips.
- **One package is held in reserve:** `@base-ui/react`, only if a searchable country box, a true
  arrow-key menu or notes that flip at screen edges are wanted. Those three are risky to hand-build.
- **Three popular picks fail this app's rules.** Vaul's own README says it is unmaintained. Vaul and
  Sonner each add a style block the app's script policy would refuse.
- **Two cautions on Public Sans:** its repository is reported as no longer actively developed, and
  whether the served file keeps lined-up table digits has to be tested.

**How it was checked.** A research agent read the two reference documents, the installed Next.js
docs and each project's npm and GitHub records on 2026-11-16. This session then confirmed on disk
the script policy in `src/proxy.ts`, that the installed React 19.3.0 exports `ViewTransition`, the
installed Next.js guide's "no configuration" line, the font loader's build-time download, Cache
Components being on, and `sharp` 0.35.5 with no install script; and on the web, Vaul's "unmaintained"
line. It looked for the Public Sans README's "not actively developed" line and did not find it at
the address tried, so that claim rests on the agent's reading. Everything else on the web rests on
the agent's reading too.

**How to read the checks.** The project's five checks are: (1) licence, (2) maintained by a known
publisher, (3) no high or critical `npm audit` issue, (4) no install script, (5) exact version
pinned. Check 3 could not be run for anything, because `npm audit` needs an install. Check 4 was read
for the package itself, not for every package under it.

**The script policy that matters.** `src/proxy.ts` sends `style-src 'self' 'nonce-…'` and
`style-src-attr 'unsafe-inline'`. In plain words: a style written on an element is allowed; a whole
style block added by a library while the page runs is refused unless it carries the page's one-time
secret.

---

## What the installed Next.js and React already give

| ID | What it is | Verdict for this app |
|---|---|---|
| L-X1 | Animated page changes, built into the installed React and Next.js | **Use.** Needs no package and no setting. |
| L-X2 | How page transitions meet Cache Components, which this app has on | **Use, with one test.** One behaviour was not verified. |
| L-X3 | The font loader, `next/font` | **Use.** Already running in this app under the script policy. |

- **L-X1.** `node_modules/next/dist/docs/01-app/02-guides/view-transitions.md` says: "View transitions work in the App Router with no configuration. React 19.3 includes the `<ViewTransition>` component and `addTransitionType` API". Checked on disk: `react` 19.3.0 exports `ViewTransition` and `addTransitionType` with no `unstable_` prefix. `Link` takes `transitionTypes` (added in v16.2.0, `…/02-components/link.md:1374`); `router.push` and `router.replace` take it too (`…/04-functions/use-router.md:44`). No `viewTransition` flag appears in the installed config reference or in `config-shared.d.ts`; none is needed. The guide warns that React's default is a crossfade: the plan's "nothing crossfades" needs `default="none"` plus a named slide class. The wrapper goes in each `page.tsx`, not the layout. Its reduced-motion block and `::view-transition { pointer-events: none }` are ready to copy. Browser back and forward carry no transition type, so they do not slide.
- **L-X2.** `…/01-next-config-js/cacheComponents.md:47-51`: with `cacheComponents` on, Next keeps the previous route mounted but hidden with React's `<Activity>`. The guide says a shared-element morph plays only when the destination renders in the same commit (a prefetched page); otherwise the new content plays its enter animation. Whether a hidden-not-unmounted page still plays its *exit* animation was not verified; task 8 should watch one page change in a production build.
- **L-X3.** `…/02-components/font.md:9-13`: "CSS and font files are downloaded at build time and self-hosted… No requests are sent to Google by the browser." `src/app/layout.tsx:33` already loads Geist through `next/font/google`, so the pattern is proven here. Font files are served from the app's own static files, which fits `font-src 'self'`.

## Accessible primitives (packages)

| ID | What it is | Verdict for this app |
|---|---|---|
| L-P1 | Base UI: unstyled, accessible controls from the MUI and ex-Radix team | **Use if** a searchable box, a true menu or edge-aware notes are wanted. The best fit of the five. |
| L-P2 | Radix UI primitives, now one `radix-ui` package | **Leave.** Works, but heavier and needs extra wiring for the script policy. |
| L-P3 | React Aria Components, from Adobe | **Leave.** Strongest on accessibility, largest to learn. |
| L-P4 | Ark UI, from the Chakra team | **Leave.** 69 packages under it for a dozen controls. |
| L-P5 | Headless UI, from the Tailwind team | **Leave.** Quiet since April. |
| L-P6 | Floating UI: positions a pop-up beside its control | **Leave.** Only the positioning half; Base UI already contains it. |

- **L-P1.** `@base-ui/react` 1.9.0, MIT, released 2026-10-09, published by GitHub Actions from `mui/base-ui` (pushed 2026-11-15). No install script. 5 direct dependencies (`@babel/runtime`, `@base-ui/utils`, `@floating-ui/utils`, `@floating-ui/react-dom`, `use-sync-external-store`). Peer `react ^17 || ^18 || ^19`. The old name `@base-ui-components/react` is deprecated. Script policy: its `CSPProvider` takes a nonce; only `ScrollArea.Viewport` and `Select` with `alignItemWithTrigger` add a `<style>` block, and the docs say inline style attributes need `style-src-attr 'unsafe-inline'`, which this app already sends (https://base-ui.com/react/utils/csp-provider). Dependency, not copy-in. Bundle weight: Not verified. Tailwind-agnostic. Whether 1.9.0 ships a stable Combobox: Not verified today.
- **L-P2.** `radix-ui` 1.8.1, MIT, released 2026-10-12, `radix-ui/primitives` pushed 2026-10-14. No install script. 55 direct dependencies in the unified package; `@radix-ui/react-dialog` 1.3.1 alone has 15, including `react-remove-scroll`, whose `react-style-singleton` creates a `<style>` element (read in its dist file; it contains nonce handling, not tested here). Peer React up to 19.
- **L-P3.** `react-aria-components` 1.22.1, Apache-2.0, released 2026-10-09, publisher `devongovett`, repo `adobe/react-spectrum` pushed 2026-11-14. No install script. 8 direct dependencies. Script-policy behaviour: Not verified.
- **L-P4.** `@ark-ui/react` 5.40.0, MIT, released 2026-10-29, `chakra-ui/ark`. No install script. 69 direct dependencies. Peer `react >=18`.
- **L-P5.** `@headlessui/react` 2.2.10, MIT, released 2026-04-07, repo pushed 2026-04-13. No install script. Depends on `@floating-ui/react`, `@react-aria/focus`, `@tanstack/react-virtual`.
- **L-P6.** `@floating-ui/dom` 1.8.0 and `@floating-ui/react` 0.27.20, MIT, released 2026-07-11. No install script.

## What the browser gives with no package

| ID | What it is | Verdict for this app |
|---|---|---|
| L-N1 | `<dialog>`: a real modal window | **Use** for the delete confirmation, the phone drawer and the phone sheet. |
| L-N2 | The `popover` attribute: a pop-up that closes on outside click or Escape | **Use** for notes beside a control and the account pop-up. |
| L-N3 | CSS anchor positioning: pins a pop-up to its button in CSS alone | **Use if** a small fallback is written. Not yet in every browser. |
| L-N4 | `<details>`: a native open-and-close section | **Use** for "show more" sections. |
| L-N5 | `inert`: switches off everything behind an open layer | **Use** where a layer is not a modal `<dialog>`. |
| L-N6 | `:focus-visible`: a focus ring for keyboard users only | **Use.** |
| L-N7 | Invoker commands: a button opens a dialog with no script | **Use if** a script fallback is kept. Too new alone. |
| L-N8 | `interestfor`: hover or focus opens a pop-up | **Leave.** One browser family only. |
| L-N9 | Native form controls: radio group, `<select>`, `<datalist>`, file input | **Use** for the segmented control, country choice and file picker. |

Support figures are from the web-features dataset 3.46.0 (the source behind MDN's Baseline banners), read today. "Widely" means in every major browser for 30 months or more; "newly" means in every major browser, more recently.

- **L-N1.** Widely available since 2024-09 (Chrome 37, Firefox 98, Safari 15.4). `showModal()` gives the focus trap, Escape, the inert background and the top layer. Closing on a backdrop click needs three lines, because `closedby` is not in Safari (Chrome 134, Firefox 141 only).
- **L-N2.** Newly available since 2025-01-27 (Chrome 116, Firefox 125, Safari 17, iOS Safari 18.3). `popover="hint"` is not usable yet (Chrome 151, Firefox 153, no Safari).
- **L-N3.** Not Baseline. caniuse lists partial support from Chrome 125, Edge 125, Firefox 147 and Safari 26.0, full support from Safari 27, about 88% of global use (https://caniuse.com/css-anchor-positioning). The dataset is stricter and lists only Chrome 157 and Safari 27 for the complete feature. A pop-up in the top layer has no parent to sit against, so older browsers need either about fifteen lines of script reading the button's position or a fixed fallback place.
- **L-N4.** Widely available. `name` for one-open-at-a-time is newly available since 2024-09-03 (Chrome 120, Firefox 130, Safari 17.2).
- **L-N5.** Widely available since 2025-10 (Chrome 102, Firefox 112, Safari 15.5).
- **L-N6.** Widely available since 2024-09 (Chrome 86, Firefox 85, Safari 15.4).
- **L-N7.** `command` and `commandfor`: newly available since 2025-12-12 (Chrome 135, Firefox 144, Safari 26.2). Under a year old, so an `onClick` beside it is still needed, which makes it pointless for now.
- **L-N8.** Interest invokers: Chrome and Edge 149 only. Not in Firefox or Safari.
- **L-N9.** A segmented control is a radio group in a `<fieldset>`: arrow keys and one-selected come free. The app already uses `type="file"` (`src/components/PlotLookup.tsx:181`) and `aria-live` regions. Styled `<select>` (customizable select) is Chrome 135 and Safari 27 only, so the country list keeps the system's own drop-down look.

## Copy-in component sets

| ID | What it is | Verdict for this app |
|---|---|---|
| L-C1 | shadcn/ui: styled components copied into the repo by its tool | **Leave.** One copied component brings five packages and its own colour system. |
| L-C2 | coss ui (formerly Origin UI): plain components on Base UI, by the Cal.com team | **Parts bin.** Read its code for how to compose Base UI, if L-P1 is taken. |
| L-C3 | Park UI: components on Ark UI | **Leave.** Built for a different styling system. |

- **L-C1.** `shadcn` CLI 4.23.0, MIT, released 2026-10-27, `shadcn-ui/ui` pushed 2026-11-13. Its changelog lists "Unified Radix UI Package" (February 2026), "Base UI as the Default" and "React Aria" (July 2026); Radix is still served (https://ui.shadcn.com/docs/changelog). Manual install needs `shadcn`, `class-variance-authority`, `cn`, `lucide-react` and `tw-animate-css`, plus the primitive library, and writes a token block with its own names (`--background`, `--primary`, `--radius`) into `globals.css` (https://ui.shadcn.com/docs/installation/manual). That would sit beside this app's `--color-canvas` family as a second way to do one thing.
- **L-C2.** `cosscom/ui`, MIT (GitHub page), built on Base UI and Tailwind, "copy, paste, and own". Last commit date and Tailwind version: Not verified. What one component drags in: Base UI at least; the rest Not verified.
- **L-C3.** `chakra-ui/park-ui`, MIT (GitHub API), pushed 2026-04-10. Its site names Ark UI and Panda CSS and does not mention Tailwind (https://park-ui.com/).

## Drawer and bottom sheet

| ID | What it is | Verdict for this app |
|---|---|---|
| L-D1 | Vaul: the well-known swipe-down sheet | **Leave.** Unmaintained, and refused by the script policy as shipped. |
| L-D2 | react-modal-sheet: a maintained sheet with drag | **Leave.** It needs the Motion library under it. |
| L-D3 | A native sheet: `<dialog>` pinned to the bottom edge, sliding in with CSS | **Use.** |

- **L-D1.** `vaul` 1.1.2, MIT, released 2024-12-14, repo pushed 2025-10-03. Its README says: "This repo is unmaintained." It depends on `@radix-ui/react-dialog`. Its dist file creates a `<style>` element with no nonce handling (read in `vaul@1.1.2/dist/index.mjs`; not run), which `style-src 'nonce-…'` refuses. 18.5 kB gzipped (bundlephobia). Fails check 2.
- **L-D2.** `react-modal-sheet` 5.7.0, MIT, released 2026-11-07, publisher `taskuteemu`. No install script. Peer dependency on `motion`: read from memory of its README, Not verified today. Its GitHub repo was not reached (rate limit).
- **L-D3.** `<dialog>` (L-N1) at `bottom: 0`, sliding with `@starting-style` and `transition-behavior: allow-discrete` (L-M3). It gives focus trap, Escape and inert background for free. What it does not give is drag-to-dismiss; a close button, Escape and a backdrop tap cover dismissal, and task 7 asks only that it "can be dismissed". If the result must stay readable *with* the map usable, the sheet is non-modal (`show()`), and focus order then needs its own check.

## Toasts and command menu

| ID | What it is | Verdict for this app |
|---|---|---|
| L-T1 | Sonner: stacked toast messages | **Leave.** Refused by the script policy as shipped; a few lines do the job. |
| L-T2 | A native status line: one `aria-live` region that speaks and fades | **Use.** The app already uses the pattern. |
| L-T3 | cmdk: a keyboard command palette | **Leave.** Not needed: four pages do not need a search box. |

- **L-T1.** `sonner` 2.0.8, MIT, released 2026-08-09, publisher `emilkowalski`, no dependencies, no install script, 9.4 kB gzipped. Its dist file injects a `<style>` element with no nonce handling (read in `sonner@2.0.8/dist/index.mjs`; not run).
- **L-T2.** `role="status"` or `aria-live="polite"` on one fixed element, text swapped in, CSS fade. `src/components/PlotLookup.tsx:67` already announces results this way. A confirmation that needs an answer is a `<dialog>`, not a toast.
- **L-T3.** `cmdk` 1.1.1, MIT, released 2025-03-14, repo pushed 2025-10-29, 16.7 kB gzipped, 4 dependencies.

## Motion

| ID | What it is | Verdict for this app |
|---|---|---|
| L-M1 | Motion (formerly Framer Motion) | **Leave.** A slide and a fade do not need 64 kB. |
| L-M2 | CSS transitions plus the browser's View Transitions | **Use.** See L-X1. |
| L-M3 | `@starting-style` and `transition-behavior: allow-discrete`: animate a thing as it appears or is removed | **Use.** Older browsers simply skip the animation. |
| L-M4 | `linear()` easing: a custom curve, such as a soft settle, in CSS | **Use if** the one curve needs more than a cubic-bezier. |
| L-M5 | tw-animate-css: ready-made Tailwind animation classes | **Leave.** The plan has four durations and one curve; that is a dozen lines. |
| L-M6 | AutoAnimate: animates list changes with one line | **Leave.** Nothing in the plan reorders. |
| L-M7 | NumberFlow: digits that roll when a number changes | **Leave.** An evidence figure must never be seen passing through wrong values. |

- **L-M1.** `motion` 14.14.0, MIT, released 2026-11-13, publisher `popmotion`, repo `motiondivision/motion`. No install script. Peer `react ^18 || ^19`. 64.3 kB gzipped for the whole package (bundlephobia; a tree-shaken import is smaller, figure Not verified).
- **L-M2.** Same-document view transitions: newly available since 2025-10-14 (Chrome 111, Firefox 144, Safari 18). `view-transition-class`, which React's integration uses: Chrome 125, Firefox 144, Safari 18.2. Cross-document transitions are not Baseline (no Firefox) and are not what Next uses.
- **L-M3.** Both newly available since 2024-08-06 (Chrome 117, Firefox 129, Safari 17.5 and 17.4). Tailwind's own docs name `@starting-style` as optional for this reason.
- **L-M4.** Widely available since 2026-06 (Chrome 113, Firefox 112, Safari 17.2).
- **L-M5.** `tw-animate-css` 1.4.0, MIT, released 2025-09-24, CSS only, no dependencies.
- **L-M6.** `@formkit/auto-animate` 0.10.2, MIT, released 2026-11-06, 3.5 kB gzipped.
- **L-M7.** `@number-flow/react` 0.6.2, MIT, released 2026-07-18, 6.3 kB gzipped.

## Icons

| ID | What it is | Verdict for this app |
|---|---|---|
| L-I1 | Lucide: about 1,700 outline icons, one stroke style | **Parts bin.** Copy the twenty shapes into the one icons file, with its notice. |
| L-I2 | Phosphor: six weights per icon | **Leave.** The React package is a year and a half old. |
| L-I3 | Tabler Icons: a very large outline set | **Leave.** Same job as Lucide. |
| L-I4 | Heroicons: the Tailwind team's small set | **Parts bin, second choice.** Not updated in two years. |
| L-I5 | Iconoir: a lighter outline set | **Leave.** |
| L-I6 | Material Symbols: Google's set | **Leave.** Reads as Google's products. |
| L-I7 | Hand-drawn, as the plan says | **Use if** the owner wants no borrowed shape. Slower, and consistency is on the drawer. |

- **L-I1.** `lucide-react` 1.73.0, ISC, released 2026-11-14, no dependencies, no install script, 38 MB unpacked (each icon is a file; only imported ones ship). The licence file is ISC for Lucide and MIT (Cole Bemis) for the icons derived from Feather; both ask only that the notice is kept (https://raw.githubusercontent.com/lucide-icons/lucide/main/LICENSE). Icons are drawn on a 24-unit grid with a 2-unit stroke: at the plan's 16 pixels the stroke lands at about 1.3 pixels, so set `stroke-width` to taste once for all of them. Copying path data for twenty icons is permitted and adds no package.
- **L-I2.** `@phosphor-icons/react` 2.1.10, MIT, released 2025-05-22, repo pushed 2026-01-06.
- **L-I3.** `@tabler/icons-react` 3.52.0, MIT, released 2026-11-14.
- **L-I4.** `@heroicons/react` 2.2.0, MIT, released 2024-11-18, repo pushed 2026-05-12. That it includes a set drawn at 16 pixels: from memory, Not verified today.
- **L-I5.** `iconoir-react` 7.12.2, MIT, released 2026-11-04.
- **L-I6.** `google/material-design-icons`, Apache-2.0, pushed 2026-10-23. The npm packages `material-symbols` and `@material-symbols/svg-400` 0.49.0 (Apache-2.0, 2026-11-12) are published by a third party, `marella`, not Google.
- **L-I7.** Tree-shaking and stroke consistency stop being questions when the shapes live in one file of the app's own.

## Typeface

| ID | What it is | Verdict for this app |
|---|---|---|
| L-F1 | Public Sans: the US government's open typeface | **Use, as the owner chose.** Two cautions below. |
| L-F2 | `next/font/google`: Next fetches the font from Google while building | **Use.** The visitor's browser never contacts Google. |
| L-F3 | `next/font/local` with the font file kept in the repo | **Use if** the build should not depend on Google being reachable. |
| L-F4 | Other free faces in the same spirit, as fallbacks | **Leave** unless Public Sans fails the digit test. |

- **L-F1.** Licence: SIL Open Font License 1.1 (https://raw.githubusercontent.com/uswds/public-sans/master/LICENSE.md). Source version v2.001. Caution one: the README says "Public Sans as a font is not currently being actively developed or maintained" and calls its own variable fonts "experimental" (https://github.com/uswds/public-sans; repo pushed 2026-10-01). A finished typeface does not rot, so this is a note, not a blocker. Caution two: the README lists tabular figures as a design goal, but whether the file Google serves keeps that feature was Not verified. Task 2 should show a column of figures with `font-variant-numeric: tabular-nums` in the sealed browser before the plan's claim "its digits line up in tables" is relied on. Next's own font table lists Public Sans as variable, weight 100 to 900, normal and italic, subsets latin, latin-ext and vietnamese (`node_modules/next/dist/compiled/@next/font/dist/google/font-data.json`).
- **L-F2.** The installed code builds a `https://fonts.googleapis.com/css2?family=…` address and fetches it with retries at build time and in `next dev` (`…/@next/font/dist/google/get-google-fonts-url.js:46`, `fetch-css-from-google-fonts.js`). So the *build machine* contacts Google; the visitor does not. The Munich ruling cited in the V2 doc concerned a visitor's address reaching Google, so this meets the rule as written. The app already builds this way for Geist. Cost: a build with no network, or with Google unreachable, fails.
- **L-F3.** Put the variable `.woff2` and the OFL text in the repo and load it with `next/font/local`. No package is needed: the file can be taken once from the `uswds/public-sans` repository or from `@fontsource-variable/public-sans` 5.3.0 (OFL-1.1, released 2026-07-19, no dependencies, no install script, 127 kB). Fontsource as an installed dependency adds nothing `next/font/local` does not do.
- **L-F4.** All OFL-1.1 per their repositories or Fontsource packages, all listed in Next's font table as variable: Source Sans 3 (weight 200 to 900; `adobe-fonts/source-sans`, pushed 2025-10-28), IBM Plex Sans (100 to 700; `IBM/plex`, pushed 2026-11-12), Atkinson Hyperlegible Next (200 to 800; its `googlefonts` repository is archived), Instrument Sans (400 to 700; repo last pushed 2023-06-14), Hanken Grotesk (100 to 900; pushed 2026-09-02). Tabular figures in each: Not verified.

## Colour tools and palette extraction

| ID | What it is | Verdict for this app |
|---|---|---|
| L-K1 | Radix Colors: ready-made twelve-step colour scales | **Leave.** Its hues are fixed; the plan's come from photographs. |
| L-K2 | Open Props: a library of ready CSS variables | **Leave.** Tailwind's theme block already holds the tokens. |
| L-K3 | Tailwind v4's oklch palette and CSS `color-mix()` | **Use.** Already installed; good for washes of the ink colour. |
| L-K4 | Leonardo (Adobe): makes colours to a target contrast ratio | **Use if** stuck: its website, as a calculator. Not as a package. |
| L-K5 | Huetone: a palette editor that shows contrast | **Leave.** Untouched since 2023. |
| L-K6 | APCA, a newer contrast measure, against WCAG 2 | **Leave.** Keep the 4.5 to 1 floor; APCA is not a standard yet. |
| L-K7 | `sharp`: reads a photo's pixels in Node | **Use if** the owner accepts declaring it. It is already on disk through Next. |
| L-K8 | `pngjs`, `jpeg-js`: small pure-JavaScript decoders | **Leave.** Old, and two packages for one job. |
| L-K9 | `node-vibrant`, `colorthief`: ready-made palette pickers | **Leave.** They pick pleasing swatches; the plan needs measured area shares. |
| L-K10 | A sealed headless Chrome canvas reading the pixels | **Use.** No package, and the project already permits it. |

- **L-K1.** `@radix-ui/colors` 3.0.0, MIT, released 2023-10-02, repo pushed 2025-12-17. Its contrast guarantees per step: from memory, Not verified today.
- **L-K2.** `open-props` 1.7.23, MIT, released 2026-01-31.
- **L-K3.** `node_modules/tailwindcss/theme.css` holds 286 `oklch()` values. `color-mix()` and oklch are widely available (since 2025-11; Chrome 111, Firefox 113, Safari 16.2). `light-dark()` is newly available (2024-05-13). Tailwind v4 itself needs Chrome 111, Safari 16.4, Firefox 128 (https://tailwindcss.com/docs/compatibility), which sets this app's browser floor already. Installed `tailwindcss` is `^4`; latest is 4.3.5 (2026-11-06).
- **L-K4.** `@adobe/leonardo-contrast-colors` 1.1.0, Apache-2.0, released 2026-02-18, 5 dependencies, repo pushed 2026-07-08. The guarantee in this project comes from `scripts/contrast.test.mjs`, not from the tool that proposed the colour, so no package is needed.
- **L-K5.** `ardov/huetone`, MIT, last pushed 2023-11-19.
- **L-K6.** `apca-w3` 0.1.9, licence field "Limited W3 License", released 2022-07-04. Its README says APCA "is being evaluated as a replacement for WCAG 2 contrast math for future standards" and that those standards "are still developmental" (https://github.com/Myndex/apca-w3). The licence's restrictions were not read.
- **L-K7.** `sharp` 0.35.5, Apache-2.0, released 2026-09-27, `lovell/sharp`. It is in `node_modules` now as a dependency of `next` 16.4.3 (`npm ls sharp`), with the prebuilt `@img/sharp-win32-x64`. The registry shows no install script for 0.35.5 and the installed `package.json` has no `install`, `preinstall` or `postinstall` script. Using it from a script without listing it leans on Next's choice; listing it as a pinned dev dependency is the honest form and downloads nothing new. Three lines give raw pixels.
- **L-K8.** `pngjs` 7.0.0, MIT, 2023-02-20. `jpeg-js` 0.4.4, BSD-3-Clause, 2022-06-07. Node alone can inflate a PNG's data with its built-in `zlib`, but has no JPEG decoder; photographs are JPEGs, so Node alone cannot do this.
- **L-K9.** `node-vibrant` 4.0.4, MIT, 2026-01-27, 6 dependencies. `colorthief` 3.5.0, MIT, 2026-08-02, no dependencies. Whether either reports each colour's share of the picture: Not verified.
- **L-K10.** Read the file in Node, hand it to the page as a data address (a `file://` picture taints the canvas), `drawImage`, `getImageData`, then group the pixels in thirty-odd lines (median cut or k-means) and count each group's share. It must meet the four conditions in `CLAUDE.md` for a sealed instance, as `scripts/shoot.mjs` does.

## Photographs of pistachios

| ID | What it is | Verdict for this app |
|---|---|---|
| L-S1 | Wikimedia Commons | **Use, first choice.** Its licences expressly allow keeping and sharing copies. |
| L-S2 | Unsplash | **Use, second choice.** Free, no credit required, copies may be distributed. |
| L-Deforest Lens | Pexels | **Use if** the repository stays private, or only the measurements are kept. |
| L-S4 | Pixabay | **Leave.** Its licence forbids passing photos on unchanged. |
| L-S5 | Openverse: a search engine over openly licensed pictures | **Not verified.** Its page refused the request. |

- **L-S1.** `Category:Pistachio nuts` exists with 126 files and six subcategories, including "Pistachio nut textures" (26 files). Each file has its own licence; Commons says it does not guarantee any file's status, so each chosen file's page is read. Its reuse page asks a reuser to credit the creator in the way the creator specified, to name or link the licence, and under share-alike to license a modified version the same way; for public-domain files credit is recommended, not required (https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia). The page does not spell out CC BY, CC BY-SA and CC0 one by one; the README in task 1 should record, per photo: title, author, source address, licence name and link, and whether the copy was changed. Preferring CC0 and public-domain files keeps the duties smallest.
- **L-S2.** The licence allows download and use for free, commercial or not, with no permission and optional credit; the long form grants the right to "download, copy, modify, distribute". Not allowed: selling unaltered copies, or compiling photos "to replicate a similar or competing service" (https://unsplash.com/license). Three to five reference photos in a repository are not that.
- **L-Deforest Lens.** Free to use and modify, credit not required. Not allowed: selling unaltered copies, implying endorsement, or redistributing on other stock or wallpaper platforms (https://www.pexels.com/license/). A public repository is not a stock platform, but the page does not say copies may be redistributed, so this is the greyer of the two.
- **L-S4.** "You cannot sell or distribute Content (either in digital or physical form) on a Standalone basis", where standalone means no creative effort applied (https://pixabay.com/service/license-summary/). An unchanged photo in a public repository is that.
- **L-S5.** https://openverse.org/about returned HTTP 403.
- Whether this repository is public or private was not checked; it changes L-Deforest Lens and L-S4 only.

## Map styling

| ID | What it is | Verdict for this app |
|---|---|---|
| L-G1 | The MapLibre style specification: the file format that colours a map | **Checked, no action.** Already in use through MapLibre. |
| L-G2 | OpenFreeMap's styles: liberty, bright, positron | **Use if** the owner wants a quieter map: positron is a one-word change. |
| L-G3 | Maputnik: a visual editor for map styles | **Leave.** Only needed for a recolour the plan rules out. |
| L-G4 | Recolouring the basemap to the palette | **Leave, as the plan says.** Feasible, but a second design job. |

- **L-G1.** `maplibre/maplibre-style-spec`, pushed 2026-11-14. Its licence was not read (the GitHub API reports a non-standard file).
- **L-G2.** The app loads `/api/basemap/styles/liberty` (`src/components/PlotMap.tsx:106`). The styles repository says "The license of this project is MIT", that liberty is forked from `maputnik/osm-liberty` and is "fresh and alive", and that positron's upstream is abandoned but kept in OpenFreeMap's fork (https://raw.githubusercontent.com/hyperknot/openfreemap-styles/main/README.md). The upstream styles' own licences are in a `LICENSE.md` that was not read. Attribution to OpenMapTiles and OpenStreetMap is required and MapLibre adds it. Positron is pale grey, so a plum outline would stand out more than on liberty's greens and yellows. Whether the relay in `src/lib/basemap.ts` passes a `positron` request was not checked.
- **L-G3.** `maplibre/maputnik`, MIT, pushed 2026-11-13. A website; nothing to install.
- **L-G4.** The style file already passes through the app's own server, which rewrites its addresses. The same step could rewrite its colours, or the page could call `setPaintProperty` after load. Both are possible with no package. The cost is choosing colours for every layer of a style built by someone else, and re-checking it when OpenFreeMap updates the style. The number of layers in liberty was not counted.

## Accessibility checking

| ID | What it is | Verdict for this app |
|---|---|---|
| L-A1 | axe-core: the standard automatic accessibility checker | **Use, as a dev dependency.** The one addition recommended. |
| L-A2 | `@axe-core/playwright` | **Leave.** It needs Playwright, which this project does not use. |
| L-A3 | Lighthouse: Google's page audit | **Leave.** Twenty-two packages, and its accessibility part is axe-core. |
| L-A4 | Pa11y | **Leave.** A stricter licence and its own browser download. |
| L-A5 | The `web-design-guidelines` skill (Vercel) | **Use.** Already in task 9; adds nothing to the app. |
| L-A6 | Chrome's own accessibility tree, read by the sealed scripts | **Use.** No package: it shows each control's name and role as a screen reader gets them. |

- **L-A1.** `axe-core` 4.14.0, MPL-2.0, released 2026-10-05, Deque (`dequelabs/axe-core`, pushed 2026-11-13), no dependencies, no install script. MPL-2.0 asks only that changes to axe's own files are shared; a development tool that is never shipped or changed raises no duty. Its README: add `axe.min.js` to the page and call `axe.run()`; it finds "on average 57% of WCAG issues automatically" and "returns zero false positives (bugs notwithstanding)". Here: a sealed-Chrome script reads the file from `node_modules` and evaluates it in the page over the DevTools connection the scripts already hold, then fails on any violation. That evaluation is expected to pass the script policy, since it does not come from the page; this was Not verified. It never reaches the browser bundle (662 kB minified would matter otherwise). The other 43% is why the keyboard pass in task 9 stays.
- **L-A2.** 4.14.0, MPL-2.0, 2026-10-15; depends on `axe-core` and expects a Playwright page.
- **L-A3.** `lighthouse` 13.6.0, Apache-2.0, released 2026-10-27, 22 direct dependencies. That its accessibility audits are axe-core: from memory, Not verified today.
- **L-A4.** `pa11y` 10.0.0, LGPL-3.0-only, released 2026-08-28, 9 dependencies. That it brings Puppeteer, which downloads a browser through an install script: from memory, Not verified today.
- **L-A5.** `vercel-labs/web-interface-guidelines`, MIT, pushed 2026-10-05. A checklist an agent reads; no npm dependency. The skill is in this session's list as `web-design-guidelines`.
- **L-A6.** The DevTools protocol's `Accessibility.getFullAXTree` call is part of Chrome. A check can assert, for example, that the dialog has a name and every icon button has a label. That call was not tried here.

## Design aids the session already has

| ID | What it is | Verdict for this app |
|---|---|---|
| L-H1 | The `frontend-design` skill (Anthropic) | **Use** when a screen is first drawn, to keep it from the default look. |
| L-H2 | The Impeccable plugin | **Use** for critique and polish passes, once a `PRODUCT.md` exists. |
| L-H3 | Playwright MCP | **Use if** the owner asks for a browser to be driven. Not for routine checks. |

- **L-H1.** Listed in this session's skills. Licence Apache-2.0 per the v1 PDF; not re-read today.
- **L-H2.** `docs/status.md:129`: `impeccable@impeccable` 4.8.2 is installed for this project only, and its step that proposes directions refuses to run without a `PRODUCT.md`. Repo `pbakaus/impeccable`, Apache-2.0, pushed 2026-11-16.
- **L-H3.** `microsoft/playwright-mcp`, Apache-2.0, pushed 2026-11-15. `CLAUDE.md` says the browser-driving MCP tools are not the sealed-headless exception, so each use opens a window and needs asking. The sealed scripts cover task 9's widths.

## Effect and block libraries

| ID | What it is | Verdict for this app |
|---|---|---|
| L-E1 | Magic UI: beams, marquees, shimmer | **Leave.** Decoration on an evidence tool reads as salesmanship. |
| L-E2 | Aceternity UI: spotlights, 3D cards | **Leave.** Same, and its licence is its own. |
| L-E3 | React Bits: text and background effects | **Leave.** Same. |
| L-E4 | Motion Primitives: restrained motion pieces | **Leave.** The calmest of the group, but it needs Motion. |
| L-E5 | Cult UI | **Leave.** |
| L-E6 | Animate UI | **Leave.** |
| L-E7 | 21st.dev: a marketplace | **Leave.** Every item needs its own licence check. |

- **L-E1.** `magicuidesign/magicui`, MIT, pushed 2026-11-13.
- **L-E2.** Its licence page allows use in unlimited end products and forbids redistributing or reselling items; it does not separate free from paid items (https://ui.aceternity.com/licence).
- **L-E3.** "MIT + Commons Clause License Condition v1.0": use is allowed, including commercially, "so long as you do not sell, sublicense, or redistribute the components themselves" (https://raw.githubusercontent.com/DavidHDev/react-bits/main/LICENSE.md). Pushed 2026-11-14.
- **L-E4.** `ibelick/motion-primitives`, MIT, pushed 2026-09-28. That it requires Motion: from memory, Not verified today.
- **L-E5.** `nolly-studio/cult-ui`, MIT, pushed 2026-10-29.
- **L-E6.** `imskyleen/animate-ui` (the old `animate-ui/animate-ui` address redirects there), pushed 2026-11-15. The GitHub API reports a non-standard licence; the V2 doc read it as MIT plus Commons Clause on 2026-11-13. Not re-read today.
- **L-E7.** Not read today.
- The plan itself rules these out: nothing loops, and no result carries a badge or a colour.

---

## The smallest set of additions

**Recommended now: one dev dependency, two copied files, no runtime package.**

| ID | What is wrong without it | What to do |
|---|---|---|
| R-1 | Hand-built controls have no automatic accessibility net. | Add `axe-core` 4.14.0 as a pinned dev dependency and run it from the sealed-Chrome scripts. Verdict: do it. |
| R-2 | Twenty hand-drawn icons take time and drift apart in style. | Copy twenty Lucide shapes into the one icons file, with Lucide's notice. No package. Verdict: do it, unless the owner wants only original shapes. |
| R-3 | The build fails if Google's font server is unreachable. | Optional: keep the Public Sans file in the repo and use `next/font/local`. Verdict: owner's call; `next/font/google` already meets the rule. |
| R-4 | A searchable country box, a true arrow-key menu or edge-aware notes are risky to hand-build. | Do not build them. Use the native forms below. Add `@base-ui/react` 1.9.0 only if the owner asks for one of the three. Verdict: hold. |
| R-5 | The palette script needs to read a photo's pixels and Node cannot decode a JPEG. | Use a sealed headless Chrome canvas. Fall back to the already-installed `sharp` 0.35.5, declared and pinned, if that turns fiddly. Verdict: canvas first. |

Control by control, plainly:

- **Dialog (delete my data).** Hand-building on `<dialog>` is *not* the riskier choice. The browser does the focus trap, Escape, the inert background and the stacking. What is hand-written is small: a name for the dialog, the backdrop click, and which button holds focus first (the safe one, "Cancel").
- **Phone drawer and bottom sheet.** Same element, same answer. The only thing given up is dragging the sheet down with a finger. The packages that offer the drag are either unmaintained (Vaul) or pull in a motion library.
- **Menu (account).** A true menu, with arrow keys, type-ahead, Home and End, is the classic place a hand-built control fails. The safe hand-built form is not a menu at all: a button that opens a `popover` holding two or three ordinary buttons and links, reached with Tab. That is a pattern the accessibility guidance accepts, and it is a few lines. If the owner wants real menu behaviour, hand-building is the riskier choice and Base UI is the answer.
- **Tooltip.** A hover tooltip must stay open while pointed at, close on Escape and work by keyboard; hand-built ones routinely miss one of these. The plan already avoids the problem: a note opens on click beside its control, which is a `popover`. Do not add hover tooltips; give an icon-only button a text label for screen readers. The one fiddly part is placing the note: CSS anchor positioning covers about 88% of use, and the rest need a short script or a fixed fallback place. If notes must flip and shift at screen edges everywhere, Base UI's Popover is the safer buy.
- **Combobox.** The riskiest of all to hand-build, and the plan does not list one. Country choice stays a native `<select>` or a text field with a `<datalist>`. If a styled, searchable box is wanted, that alone would justify Base UI.
- **Segmented control, fields, file picker, chips, tables in a frame, theme switch, toasts.** Native elements and CSS cover each. A scrolling table frame needs `tabindex="0"`, a role and a label so a keyboard can scroll it; axe-core flags it if forgotten.

**Why Base UI, if anything.** Of the five primitive libraries it is the only one whose docs were read handling this app's script policy by design, it is one package with five under it, it is the most active, and it is what shadcn/ui now defaults to. Its five checks today: MIT; MUI, pushed yesterday; audit not run; no install script; pin `1.9.0`.

## What changed against the two reference documents

| Earlier entry | What is different now, for this app | What to do |
|---|---|---|
| V2: Base UI "not now", Radix "keep" | That was an app with Radix installed. Here nothing is installed, and Base UI fits the script policy better. | If a primitive is ever added, Base UI. |
| V2: page transitions through the router | This app's Next.js and React have their own, with no setting. | Use L-X1. |
| V2 "not verified": React 19.3 making `ViewTransition` stable | Verified on disk: `react` 19.3.0 exports it without a prefix, and the installed Next docs say so. | Checked, no action. |
| V2: Motion "use" | Not installed here, and the plan's motion is a slide and a fade. | Leave. |
| V2: Lucide "keep" | Not installed here. | Copy shapes, no package. |
| V2: Fontsource "use" | `next/font` is built in and already in use. | Fontsource only as a place to get the file. |
| V2: NumberFlow "optional" | Evidence figures must not roll through wrong values. | Leave. |
| V2: Radix Colors "optional" | Last released 2023-10-02; fixed hues. | Leave. |
| V2: Tailwind v4 "separate decision" | This app is already on v4. | Checked, no action. |
| V2: view transitions "in all major browsers since Firefox 144" | Confirmed: Baseline newly available 2025-10-14. | Checked, no action. |
| v1: shadcn/ui on Base UI since July 2026, React Aria added | Confirmed by the changelog's titles today. | Checked, no action. |
| v1: React Bits and Aceternity licence notes | React Bits re-read: still MIT plus Commons Clause. Aceternity's page still does not split free from paid. | Checked, no action. |
| v1: Playwright MCP as the way to test | This project's rules put browser-driving MCP tools behind asking. | Sealed headless scripts first. |
| Not in V2 or v1: Vaul | README says "This repo is unmaintained". | Leave. |
| Not in V2 or v1: Sonner, Vaul and the script policy | Both add an unsigned style block. | Leave. |
| Not in V2 or v1: Public Sans upkeep | Its README says it is not actively developed. | Note it; test the digits. |
| Not in V2 or v1: quiet projects | Headless UI (April 2026), Phosphor's React package (May 2025), Heroicons (November 2024), cmdk (March 2025), Park UI (April 2026), Atkinson Hyperlegible Next's repo archived. | Reason enough to leave each. |
| v1: agent-chat libraries, generative UI, game tools | Skimmed; nothing there serves this interface. | Out of scope. |

## Not verified

- `npm audit` for every package named: nothing was installed, so check 3 was not run for any.
- Install scripts in packages *under* each candidate: only the top package was read.
- Whether Google's copy of Public Sans keeps tabular figures, and the same for the fallback faces.
- Whether a page kept hidden by Cache Components still plays its exit animation.
- That Sonner and Vaul are in fact blocked by this app's policy: read in their built files, not run.
- That Radix Dialog's scroll lock needs nonce wiring here: read in its dependency's file, not run.
- That axe-core evaluated over the DevTools connection passes the script policy; that `Accessibility.getFullAXTree` gives what a check needs.
- Base UI: bundle weight in a real build, and whether 1.9.0 has a stable Combobox.
- React Aria Components and Ark UI under the script policy.
- coss ui: last commit date, Tailwind version, what one component brings. Park UI's Tailwind support.
- `react-modal-sheet` needing Motion; Motion Primitives needing Motion; Lighthouse using axe-core; Pa11y bringing Puppeteer; Heroicons having a 16-pixel set; Radix Colors' contrast guarantees. All from memory.
- Tree-shaking of each icon package in a Turbopack build.
- Openverse (HTTP 403). The full Pexels and Pixabay terms behind their summary pages. The licence of any single Wikimedia file.
- Whether the repository is public, which decides L-Deforest Lens and L-S4.
- The upstream licences of the OpenFreeMap styles (`LICENSE.md` not read), the style spec's licence, the number of layers in liberty, and whether the relay passes `positron`.
- `apca-w3`'s licence text. Animate UI's licence, 21st.dev's terms.
- `colorthief` and `node-vibrant` reporting area shares.
- The web-features dataset's entry for `overscroll-behavior` looked wrong (listed as not Baseline) and was not used.
- Star counts and dates are a one-day snapshot. The 30-minute budget meant each source was read once.

## Addresses read

The web pages the research agent read on 2026-11-16, beside each package's npm and GitHub records.

- https://unpkg.com/web-features@3.46.0/data.json
- https://unpkg.com/sonner@2.0.8/dist/index.mjs , https://unpkg.com/vaul@1.1.2/dist/index.mjs , https://unpkg.com/react-style-singleton@2.2.3/dist/es2015/singleton.js , https://unpkg.com/react-remove-scroll-bar@2.3.8/dist/es2015/component.js , https://unpkg.com/number-flow@0.6.2/dist/index.mjs , https://unpkg.com/@number-flow/react@0.6.2/dist/index.mjs , https://unpkg.com/@formkit/auto-animate@0.10.2/index.mjs , https://unpkg.com/cmdk@1.1.1/dist/index.mjs
- `https://bundlephobia.com/api/size?package=…` for sonner, vaul, @number-flow/react, motion, @formkit/auto-animate, cmdk, axe-core
- https://github.com/emilkowalski/vaul
- https://base-ui.com/react/utils/csp-provider
- https://ui.shadcn.com/docs/changelog , https://ui.shadcn.com/docs/installation/manual
- https://coss.com/ui , https://github.com/cosscom/ui
- https://park-ui.com/
- https://raw.githubusercontent.com/uswds/public-sans/master/LICENSE.md , https://github.com/uswds/public-sans
- https://raw.githubusercontent.com/lucide-icons/lucide/main/LICENSE
- https://raw.githubusercontent.com/DavidHDev/react-bits/main/LICENSE.md
- https://ui.aceternity.com/licence
- https://unsplash.com/license , https://www.pexels.com/license/ , https://pixabay.com/service/license-summary/
- https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia , https://commons.wikimedia.org/wiki/Category:Pistachio_nuts
- https://openverse.org/about (HTTP 403)
- https://raw.githubusercontent.com/hyperknot/openfreemap/main/README.md , https://raw.githubusercontent.com/hyperknot/openfreemap-styles/main/README.md
- https://caniuse.com/css-anchor-positioning
- https://tailwindcss.com/docs/compatibility
- https://github.com/Myndex/apca-w3
- https://github.com/dequelabs/axe-core
- https://github.com/vercel-labs/web-interface-guidelines
- https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button (gave no per-attribute status)

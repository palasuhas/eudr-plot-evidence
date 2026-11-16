# Free UI libraries and the Genauly redesign: research, v2

_Researched and checked on 2026-11-13. Follows the founder's report
`AI_UI_Plugins_and_Game_Tools_Report.pdf` (checked 2026-10-03), called "v1" below.
Informational only, not legal advice._

**Purpose.** The founder wants the landing page and the whole app redesigned because the current
look reads as machine-made. v1 listed free tools in general. This version asks a narrower question:
which free libraries would actually help Genauly look and feel designed, which would make it look
more generic, and what the redesign needs that no library provides.

**Summary.**

- **The generic look is not a missing-library problem.** Anthropic's own guidance names the causes:
  a default typeface, a timid colour palette, predictable layouts and scattered motion. Genauly
  uses Inter, the first typeface on Anthropic's avoid list. A library cannot fix those choices, and
  the popular effect libraries are a main source of the look the founder wants to leave.
- **Almost everything the redesign needs is already installed.** Page transitions, micro-animation
  and accessible controls are covered by what the app ships today. The recommended additions are
  one new typeface pair and, optionally, one small number-animation package.
- **Recommended: add little, decide much.** Pick a visual direction from the mockups first, turn it
  into tokens (type, colour, corners, motion timings), then rebuild the landing page and the app
  shell on those tokens. Treat effect libraries as a parts bin for one or two pieces, never as the
  style.
- **Four v1 entries have changed** (HeroUI's licence, Tremor's and Kibo UI's activity, Origin UI's
  name). They are listed in the last section.

## What makes an interface look machine-made

This section is here because it decides everything after it: the cure is a set of design decisions,
and libraries only matter once those are made.

Anthropic publishes guidance on this for its own models. It says that without direction a model
drifts to the most common choices, and names four things to decide on purpose.

| Dimension | What Anthropic says to do | Where Genauly stands today |
| --- | --- | --- |
| Typography | Choose a distinctive typeface and use it decisively. Avoid Inter, Roboto, Arial and system fonts. Use strong contrast in weight and size. | Uses Inter (measured, see details). |
| Colour | Commit to one cohesive theme. A dominant colour with sharp accents beats an evenly spread palette. | Not audited in this research. The mockup session covers it. |
| Motion | One well-staged moment, such as a page load with staggered reveals, beats many scattered small animations. | Motion exists in 63 files. Whether it is staged or scattered was not audited. |
| Backgrounds | Create depth and atmosphere instead of flat fills. | Not audited in this research. |

- Typeface evidence: `tailwind.config.ts:119` sets `Inter Variable` as the sans family, loaded by
  `@fontsource-variable/inter` in `src/main.tsx:24`.
- Anthropic also warns against "predictable layouts and component patterns" and against repeating
  the same replacement choice every time (it names Space Grotesk as the new default to avoid).
- The same guidance is what the parallel mockup session was told to follow, and it is built into
  the `frontend-design` skill already available in this project.

## What Genauly already has

This section is here so the redesign does not buy what it already owns. The conclusion: the
foundation is sound and current, and the work is restyling, not re-platforming.

| Need | Already installed | Verdict |
| --- | --- | --- |
| Micro-animation | `framer-motion` 11.18.2, used in 63 files | Keep. It is the same library Anthropic recommends under its new name, Motion. |
| Page transitions | `react-router-dom` 6.30.6 | Keep. It already supports the browser's built-in page transition. Nothing to install. |
| Accessible controls | Radix UI (8 packages) | Keep. Still maintained and still supported by shadcn/ui. |
| Icons | `lucide-react` | Keep. One icon set is already the rule. |
| Self-hosted fonts | `@fontsource-variable/inter` | Keep the method, change the typeface. |
| Reduced-motion support | present in 36 files | Keep. Every new animation must honour it. |

- Page transitions: the installed router exposes a `viewTransition` option on links and
  navigation. It uses the browser's View Transitions feature, which has been in all major browsers
  since Firefox 144 (October 2025). Older browsers skip the animation and navigate normally.
- Enter and exit animation (`AnimatePresence`) is used in 24 files, and no file calls the browser's
  page transition yet. Whether any of those 24 animate a whole page change was not checked.
- The 400 kB main-chunk budget (`pnpm check:bundle`) applies to anything added.

## Libraries: what to use, what to leave

This is the core of the research. Each row carries a verdict for Genauly specifically. Licences,
star counts and last-activity dates were read from GitHub on 2026-11-13 unless a note says
otherwise.

### Motion and transitions

| Library | What it is | Licence | Verdict for Genauly |
| --- | --- | --- | --- |
| Motion (formerly Framer Motion) | The animation library the app already uses. | MIT | **Use.** Already installed. |
| View Transitions (browser feature) | Animated page changes built into browsers. | Web standard | **Use.** Free, no code to ship, works with the installed router. |
| GSAP | A powerful timeline animation engine, free since Webflow bought it. | Not open source. Free "standard licence" owned by Webflow. | **Leave.** A second animation engine the app does not need, and Webflow may change the terms. |
| Lenis | Smooth, weighted scrolling for marketing pages. | MIT | **Leave.** Changes how scrolling feels for everyone, and native scrolling is safer on phones. |
| AutoAnimate | Adds animation to list changes with one line. | MIT | **Leave.** Motion already does this. |
| Anime.js | A general animation engine. | MIT | **Leave.** Overlaps Motion. |
| NumberFlow | Numbers that roll when they change (scores, streaks, counts). | MIT | **Optional.** Small, and scores and streaks are where Genauly has numbers worth animating. |
| Rive / dotLottie | Players for pre-made vector animations, such as a mascot. | MIT (players) | **Later, only if a chosen direction needs a character animation.** Genauly has its own picture generator. |
| Rough Notation | Hand-drawn underlines and highlights that draw themselves. | MIT | **Optional, with care.** Fits a "marker pen" idea, but untouched since March 2024. |

### Effect and block libraries (copy-and-paste)

These are collections of ready-made animated pieces: glowing borders, moving beams, spotlight
cards, scrolling logo strips. They are free and easy, and that is the problem: they are what
thousands of generated landing pages are made of. Several effects in them also sit on Genauly's
own rejected list (`/design` §7).

| Library | Licence | Activity | Verdict for Genauly |
| --- | --- | --- | --- |
| Magic UI | MIT | Active, about 23k stars | **Parts bin only.** At most one or two pieces, restyled. |
| Motion Primitives | MIT | Active (Sept 2026) | **Parts bin only.** The most restrained of the group. |
| Cult UI | MIT | Active | **Parts bin only.** |
| Eldora UI, Kokonut UI, Animata, Fancy Components | MIT | Mixed; Fancy quiet since March 2026 | **Leave.** Same kind of effects, nothing the three above lack. |
| React Bits | MIT plus Commons Clause | Active, about 52k stars | **Allowed, but leave.** Text and background effects. Free to use in the app, never to resell. |
| Animate UI | MIT plus Commons Clause | Active | **Allowed, but leave.** Same condition as React Bits. |
| Aceternity UI | Own licence, free and paid tiers | Not on public GitHub | **Leave.** Spotlights and 3D cards are the signature generated look. |
| 21st.dev | Varies per item | Marketplace | **Leave.** Each item needs its own licence check. |

### Component foundations

| Library | Licence | Verdict for Genauly |
| --- | --- | --- |
| Radix UI | MIT | **Keep.** Installed and working. |
| shadcn/ui | MIT | **Do not migrate.** Useful as a source for a single missing component. Its default look is itself widely recognised. |
| Base UI | MIT | **Not now.** shadcn/ui's default since July 2026, but switching gains nothing a learner would see. |
| React Aria (Adobe) | Apache-2.0 | **Not now.** Same reason. |
| HeroUI, Mantine, daisyUI, Flowbite | Apache-2.0, MIT, MIT, MIT | **Leave.** Each brings its own complete look, which would replace one generic style with another. |
| coss ui (formerly Origin UI) | MIT | **Parts bin only.** Plain, well-made form pieces. |

### Typefaces, icons and colour

| Resource | Licence | Verdict for Genauly |
| --- | --- | --- |
| Fontsource | MIT tooling; each font has its own licence, mostly the Open Font License | **Use.** Already the app's method. Keeps fonts on Genauly's own server. |
| Google Fonts (catalogue) | Mostly Open Font License | **Use as a catalogue only, never linked from Google's servers.** See the note on Germany below. |
| Fontshare | Its own free licence | **Not verified.** Check the licence page by hand before using a font from it. |
| Lucide | ISC | **Keep.** |
| Phosphor, Tabler Icons | MIT | **Leave** unless a chosen direction needs several icon weights. One set only. |
| Radix Colors | MIT | **Optional.** Ready-made accessible colour scales, useful when building the new tokens. |
| Tailwind CSS v4 | MIT | **Separate decision, not part of the redesign.** See details. |

- **Germany and web fonts.** A Munich court ruled on 2022-01-20 (case 3 O 17493/20) that loading
  Google Fonts from Google's servers passed a visitor's IP address to Google without consent.
  Genauly already self-hosts its font, so the rule is simply: keep doing that for any new typeface.
  The mockups may load fonts from Google for review; production must not.
- **GSAP's licence.** Free for commercial sites and apps. Not allowed in tools that compete with
  Webflow's visual animation builder. Webflow keeps ownership and may revise the terms; earlier
  versions stay usable under their old terms.
- **Commons Clause** (React Bits, Animate UI): use in a product is allowed, including a paid one.
  Selling or redistributing the components themselves is not. Both licence files were read
  directly.
- **Tailwind v4.** Needs Safari 16.4, Chrome 111 or Firefox 128 and newer, and renames many utility
  classes. Genauly is on 3.4.19. Nothing in a redesign requires v4. One practical cost of staying:
  pieces copied from shadcn-style libraries are increasingly written for v4 and need small edits.
- **shadcn/ui and Tailwind 3.** Its 2026 changelog does not say whether Tailwind 3 projects are
  still supported. Treat any copied component as needing adaptation.

## Tools that help Claude design (never shipped in the app)

This section is here because the quality of the result depends more on how the work is directed
than on what is installed. The conclusion: the project already has the right tools, and should add
none.

| Tool | Licence | Status here | Verdict |
| --- | --- | --- | --- |
| `frontend-design` skill (Anthropic) | Apache-2.0 | Available | **Use** for every new direction. |
| impeccable plugin | Apache-2.0 | Enabled since 2026-11-04 | **Use for previews**, as already decided in `DECISIONS.md` §s270. |
| Genauly `design` skill | Project's own | In the repo | **Use for product rules.** Its visual rules will need rewriting once a direction is chosen. |
| Playwright MCP (Microsoft) | Apache-2.0 | Connected | **Use** to check every screen at phone and desktop width. |
| Web Interface Guidelines (Vercel) | MIT | Available as a skill | **Use once**, as an audit after the rebuild. |
| Chrome DevTools MCP (Google) | Apache-2.0 | Not installed | **Leave.** Playwright covers the need. |
| shadcn/ui MCP, Figma MCP, 21st.dev Magic MCP | MIT, service terms, ISC | Not installed | **Leave.** Each one uses working memory for libraries this plan does not adopt. |

## Recommendations

Each item is a decision or an action, in the order suggested at the end.

| ID | What is wrong | What to do |
| --- | --- | --- |
| R1 | The typeface is Inter, the most common choice there is. | Choose a distinctive pair with the chosen direction and self-host it through Fontsource. |
| R2 | Moving between pages has no shared transition. | Adopt the browser's built-in page transition through the installed router, with one shared rule. |
| R3 | There is no single motion plan. | Define one timing family and one staged entrance per page. Keep Motion. Add no second engine. |
| R4 | Effect libraries are tempting and would repeat the problem. | Allow at most two borrowed pieces on the landing page, MIT-licensed, restyled to the tokens. |
| R5 | The component layer could be replaced, at high cost and no visible gain. | Keep Radix and Genauly's own components. No migration to shadcn/ui or Base UI. |
| R6 | Tailwind v4 is the current version and the app is on v3. | Checked, no action for the redesign. Raise it later as its own decision. |
| R7 | The `design` skill encodes today's look as law. | After the founder picks a direction, rewrite its visual rules in the same change as the tokens. |
| R8 | Scores and streaks change without any feedback of their own. | Optional: add NumberFlow for those numbers only, if the bundle budget allows. |

- R1: `tailwind.config.ts:119`, `src/main.tsx:24`, package `@fontsource-variable/inter`.
- R2: `react-router-dom` 6.30.6 exposes `viewTransition` (confirmed in its installed type
  definitions). Honour `prefers-reduced-motion` in the CSS.
- R3: CLAUDE.md already asks for one timing family of 0.12 to 0.18 s. The redesign may change the
  numbers; it should keep the idea of one family.
- R4: the reward-colour rule and the `/design` §7 rejected list still apply to anything borrowed.
- R7: `.claude/skills/design/SKILL.md` and the "Founder design preferences" section of `CLAUDE.md`.
  Locked structures (bottom bar, Prüfung frame, rails) are product rules and stay unless the
  founder says otherwise.

**Suggested order.** Quick decisions first: R5 and R6 need only a yes. Then the founder's choices:
a direction from the mockups, which settles R1 and R3. Then the build, in this order: tokens and
typeface (R1, R7), landing page (R4), app shell and page transitions (R2), then one zone at a time.
R8 is optional and last.

## What changed since v1

This section corrects v1 where the facts have moved, so nobody relies on a stale line.

| v1 entry | What is wrong | What to do |
| --- | --- | --- |
| HeroUI licence | v1 said to trust the repository's MIT licence. GitHub now reports Apache-2.0. | Treat it as Apache-2.0. Not relevant unless HeroUI is adopted. |
| Tremor | Listed as a reliable dashboard library. Its repository has had no activity since 2025-10-10. | Do not start new work on it. Genauly's charts use Recharts already. |
| Kibo UI | Now lives under `shadcnblocks/kibo`, quiet since 2026-05-04. | Checked, no action. Not recommended above. |
| Origin UI | Renamed coss ui (`cosscom/ui`), MIT. | Use the new name when looking it up. |
| React Bits, Aceternity UI | v1's licence notes are still correct. | Checked, no action. |
| shadcn/ui on Base UI | v1's July 2026 note is confirmed by the official changelog. | Checked, no action. |

## What was not verified

- **Fontshare's licence.** The licence page returned no readable text.
- **React 19.3 making its own `ViewTransition` component stable.** The GitHub release v19.3.1
  (2026-10-14) exists; the claim about the component comes from search results quoting the React
  team, not from react.dev read directly. It does not affect the recommendation, since Genauly is
  on React 18 and R2 needs only the router.
- **Aceternity UI's free tier.** Its licence page does not separate free from paid items.
- **Genauly's colour, layout and background choices.** Only the typeface was measured. The
  judgement that the app looks generic is the founder's; this research did not audit the screens.
- **v1's sections on agent chat libraries and game tools.** Out of scope here and not re-checked.
- **Star counts and dates** are a one-day snapshot.

## Sources

- Anthropic, prompting best practices, "Frontend design":
  https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices
- Anthropic cookbook, prompting for frontend aesthetics:
  https://platform.claude.com/cookbook/coding-prompting-for-frontend-aesthetics
- Anthropic, prompting Claude Fable 5.2:
  https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2
- Same-document view transitions reach all major browsers (2025-10-16):
  https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available
- GSAP standard licence: https://gsap.com/community/standard-license/
- Aceternity UI licence: https://ui.aceternity.com/licence
- Tailwind CSS v4 upgrade guide: https://tailwindcss.com/docs/upgrade-guide
- shadcn/ui changelog: https://ui.shadcn.com/docs/changelog
- Munich ruling on Google Fonts, summary: https://www.theregister.com/2022/01/31/website_fine_google_fonts_gdpr/
- Licences, stars and activity: each project's GitHub repository, read through the GitHub API on
  2026-11-13. Licence files read in full for React Bits, Animate UI and Lucide.

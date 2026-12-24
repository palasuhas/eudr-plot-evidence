# Publication cleanup proposal

**Purpose.** Let the owner review exactly what will be removed before replacing GitHub history,
while retaining the private development record and the project's own implementation work.

**Current status, 26 November 2026.** The first approved rewrite completed on 24 November across
70 branches, verified at main `bd8a54e`, with a fresh clone. The original proposal and verification
below are dated evidence of that first pass. The second cleanup at the end of this document replaced
GitHub history on 26 November at the owner's word, across the three remaining branches (main
`05b1f56`, 632 commits became 626), verified with a fresh clone. The owner reversed the first pass's skill policy
on 25 November: the owner's own skills are now excluded and public skills are kept with credits
(see the second cleanup's table).

**Since then.** The owner made this repository public on 24 December 2026, after the gates in
[`public-release-readiness.md`](public-release-readiness.md) closed. Below is the dated record of
the cleanup, so where it says "private" or "pending" it describes November.

**Summary.**

- PR #61 merged as `c870def` after independent diff, application/database and deployment reviews.
  GitHub checks and the Vercel preview passed; the merged commit's deployment also succeeded.
- The main and submission repositories remain private. No submission sync is planned.
- The first rewrite replaced GitHub history on 24 November and the second on 26 November, each
  approved by the owner in chat; `main`'s protection was restored after each. No public visibility
  change is authorized by either.
- The existing local repository remains a private backup. Its conversation archive is excluded
  from this work and must never be uploaded from that checkout.

## Files and text to exclude

The owner approved conservative removal where redistribution permission could not be established.
This is a publication choice, not a determination that every excluded file is infringing.

| Group | Proposed treatment |
| --- | --- |
| Four Turing College handbooks/decks and four publisher reference PDFs/decks removed by PR #61 | Remove every historical filename/version reachable from the selected GitHub branches. |
| Generated `Capstone Idea and Research.pdf` and unverified `AI_UI_Plugins_and_Game_Tools_Report.pdf` | Remove the binary copies; retain the research Markdown with course criteria removed. |
| Course-derived `tc-*` commands and agents | Exclude current and historical copies, including nested kit paths. |
| Vendored skill families without complete redistribution notices | Exclude them from publication; retain `sp-*` owner workflows, `screenshot-to-doc`, and `frontend-design` with its Apache licence. *Reversed on 2026-11-25; see the second cleanup.* |
| Dark/light reference screenshots without individual source/permission records | Exclude the images; retain original measurements and analysis. |
| Four unverified landing-page raster assets | Exclude old versions; replace with original SVG artwork and record provenance. *The hero picture, `field-atlas.jpg`, returned on 2026-11-26 once the owner confirmed it is an OpenAI ImageGen illustration; see [asset provenance](../public/brand/README.md#the-hero-picture).* |
| Course rubric/brief summaries in README, research notes and plan 4 | Remove course instructions; retain project implementation choices, tasks and evidence. |
| Course taxonomy in the archived research atlas | Replace with ordinary project categories; retain the ideas and research. *Superseded on 2026-11-26; see the second cleanup.* |

All project plans remain. The owner's protected Neon brief is byte-preserved. The feedback PDF
remains ignored and is neither read nor committed. Source-card illustrations, brand signatures,
generated mockups and licensed pistachio photos have recorded provenance and are retained.

## Backup and replacement procedure

The verified pre-cleanup Git bundle and a convenient main-tree ZIP are stored outside the project,
in the sibling `Capstone - reference - private backup` folder (named `Capstone private publication
backup` until 2026-12-14), which also holds both rewrites' working records. The bundle contains the 70 branches
fetched directly from GitHub before cleanup; it includes historical versions missing from the ZIP.
It does not contain the owner's local-only conversation archive. That archive stays where it is.

The rewrite uses an isolated GitHub copy, never the owner's checkout. Before any remote update,
compare every old and proposed branch tip, verify excluded paths/blobs are absent, check that
unrelated application files and protected writing are preserved, and show the owner the results.
Use explicit branch updates with expected-old-commit leases. Do not mirror-push or publish local
backup refs. Any temporary protection change must be separately approved and restored.

After approval and a successful GitHub rewrite, use a fresh clone for future development. Do not
pull the new history into the old backup or merge old branches back. Configuration and ignored
local files can be transferred without committing them. The old repository stays private locally.

## Remaining publication gates

Rewriting branch history changes commit IDs and can invalidate old signatures and PR comparisons.
It does not erase GitHub pull-request refs, cached commit pages, forks or copies already downloaded.
GitHub's support documentation limits what it will purge; a branch rewrite alone does not certify
that the restricted material is no longer accessible. Keep the repository private until this is
resolved. The existing conversation-archive Support request remains separate and untouched.

Recheck the final tree, historical branch coverage, third-party notices and GitHub security
features before publication. The root code-licence decision and admin-bypass decision remain
open. No public release is part of this cleanup approval.

## Verification record

The current-tree proposal removes 454 files: 426 vendored skill files, eight course prompts,
two derived/unverified PDFs, 14 reference screenshots and four landing-page raster images.
Four original SVG replacements and provenance documentation accompany the deletions.

All 353 offline tests passed with no skips. Lint, TypeScript, the production build and the
documentation-anchor check passed. The landing page fits the ten tested desktop sizes; the
four additional phone/tablet sizes showed no horizontal overflow. Desktop and phone screenshots
were inspected. No hosted database or provider call was required for these checks.

The isolated pre-cleanup snapshot contains 70 GitHub branches and 1,186 commits. Its draft
excludes 479 historical paths and 473 distinct blobs, including renamed and identical copies.
Every surviving commit tree (1,185) matches the declared transformation exactly; one commit
became empty, independently confirmed against its parent. The protected brief is unchanged.
An independent reviewer also traversed all original trees and confirmed the exclusion inventory.
A pattern scan of 4,108 remaining blobs found no matches for the credential forms or known
course-checklist phrases searched. This is not a guarantee against secrets or an exhaustive IP review.

The remote Dependabot branch was automatically removed after its fix landed; it will not be
recreated. The final rewrite must refresh the remote snapshot after this cleanup PR is reviewed
and merged, verify the same exclusions again and include the new artwork on main. The draft
branch map is review evidence, not a push script or a final approved set of commit IDs.

The earlier security review's PGlite tests do not prove hosted multi-connection contention.
This cleanup does not enable shipment intake or write to a hosted database. GitHub reported
zero forks and zero Actions artifacts during preparation; cached commits and PR refs remain
outside the verified branch-history scope.

See [GitHub's history-removal guidance](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)
for the distinction between rewritten branches and retained server-side references.


## Second cleanup prepared, 25 November 2026

The content review found material missed by the first exclusion list. The owner authorized notice
fixes and a revised cleanup preview, with review before another rewrite. The repository stays
private and the existing local backup stays untouched.

| Material | Proposed additional treatment |
| --- | --- |
| `CAP_afa.md` | Exclude every historical path with this filename and identical blob copies. |
| Personal account-closure record dated 2026-11-23 | Exclude the whole record, including its private repository and local-folder inventory. |
| `Capstone Ideas.md`, at all historical locations | Remove job-search lanes, employer feedback, career-fit/experience commentary and private repository details; retain project ideas and technical research. |
| `Capstone Idea and Research.md`, at all historical locations | Remove the personal profile section and private career-source locations; retain public research and citations. |
| `eco-score-sources.md` and the docs index | Remove private career-workflow references; retain public source links and project folder guidance. |
| The owner's own agent skills, commands and agents: `.claude/skills/sp-*`, `.claude/skills/screenshot-to-doc`, `.claude/commands/sp-*.md`, `.claude/agents/slop-checker.md` | Exclude every historical copy, from `7dd7803` onwards and as re-added by `8227a81`. This reverses the first pass, which kept them (owner, 2026-11-25). On `main` they are untracked and ignored since PR #64. |
| Course-derived `tc-*` commands, agents and skills, including `.claude/commands/tc-review-diff.md` | Exclude every historical copy again: `8227a81` re-added `tc-review-diff.md` after the first rewrite. Untracked and ignored since PR #64. |
| The owner's private repository paths (the earlier apps and the agent kit) and the owner's other GitHub account name | Replace with plain words at every historical location, as the current tree now does (owner, 2026-11-25). The exact names are kept with the local rewrite preview, not in this repository. |
| Local folder paths under the owner's user folder | Replace with plain words such as "a temporary worktree" at every historical location. |
| The archived research atlas, `docs/archive/atlas-2026-11-23/` | Every historical version becomes the Deforest-Lens-only version merged in PR #66; files it no longer has are removed from every commit (owner, 2026-11-26). |
| Personal email addresses in commit records | Every commit's author and committer address becomes the owner's GitHub no-reply address (owner, 2026-11-26). |
| Public open-source skills: the eight from `vercel-labs/agent-skills`, `design-doc-mermaid`, `senior-backend` and `frontend-design` | Keep as copied, with their credits in `.claude/README.md` and `senior-backend`'s MIT licence. This reverses the first pass's exclusion of vendored skill families (owner, 2026-11-25). |

PR #63 (merged as `09d8f69`) also added distributed Ipregistry CC BY-SA notices and adaptation terms, the Next.js
MIT notice, Lucide and Public Sans licence copies, and map-image attribution, and points to
`.claude/README.md` for the credited agent skills. Sources and method
links the notices. The map attribution now stays open for five seconds before automatic collapse;
a deliberate map interaction can close it earlier, and explicitly reopened attribution stays open.
The separate forest-layer panel retains its existing timing.

The history preview uses a new isolated snapshot of GitHub branches, plus this task branch.
It records exact old/new ref IDs and validates each transformed commit tree. No push script runs
as part of preparation. The original application's files and the protected owner brief must match
their source versions except for the explicitly reviewed changes in PR #63.

PR #63 is merged; review the local preview before replacing refs. After any merge or
new remote commit, refresh the snapshot and mapping; a stale preview is not approval for changed
refs. Any later update must use explicit expected-old leases and a separately approved protection
procedure, restore protections, verify the remote refs, and create another fresh working clone.
Never merge the old backup's history back.

GitHub's retained commits and PR refs remain outside this local verification. The existing Support
ticket is pending; no new message is sent by this work. The code-licence decision, security-setting
recheck and explicit owner instruction to make the repository public remain publication gates.


### Verification of the notice branch

The production build, TypeScript and lint passed. The full offline run passed 352 of 353 checks;
its link checker encountered the two deletions before they were staged. After staging the
deletions, that check passed separately. No application test failed.

The production-browser attribution check passed: the credit was visible initially, collapsed
after 5,617 ms, stayed open when explicitly reopened, and collapsed on a deliberate drag.
All five distributed notice/licence URLs returned HTTP 200. The method page was inspected at
1280 × 900 and 390 × 844 with no horizontal overflow. No environment file was copied and no
hosted database or AI-provider request was made; the attribution check used the live basemap.

The documentation sweep inventoried and searched all 101 previously tracked Markdown files,
then read affected matches. It corrected current cleanup status and the attribution decision.
Historical plans and measurements remain dated evidence, not newly verified claims. The
protected owner brief is unchanged. Other browsers, physical devices, full-image OCR,
all bundled dependency notices and provider terms were not audited in this follow-up.

# Publication cleanup proposal

**Purpose.** Let the owner review exactly what will be removed before replacing GitHub history,
while retaining the private development record and the project's own implementation work.

**Summary.**

- PR #61 merged as `c870def` after independent diff, application/database and deployment reviews.
  GitHub checks and the Vercel preview passed; the merged commit's deployment also succeeded.
- The main and submission repositories remain private. No submission sync is planned.
- Cleanup is prepared locally. No force push, ruleset relaxation or new public visibility change
  is authorized by this proposal. The owner will approve the exact rewritten refs separately.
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
| Vendored skill families without complete redistribution notices | Exclude them from publication; retain `sp-*` owner workflows, `screenshot-to-doc`, and `frontend-design` with its Apache licence. |
| Dark/light reference screenshots without individual source/permission records | Exclude the images; retain original measurements and analysis. |
| Four unverified landing-page raster assets | Exclude old versions; replace with original SVG artwork and record provenance. |
| Course rubric/brief summaries in README, research notes and plan 4 | Remove course instructions; retain project implementation choices, tasks and evidence. |
| Course taxonomy in the archived research atlas | Replace with ordinary project categories; retain the ideas and research. |

All project plans remain. The owner's protected Neon brief is byte-preserved. The feedback PDF
remains ignored and is neither read nor committed. Source-card illustrations, brand signatures,
generated mockups and licensed pistachio photos have recorded provenance and are retained.

## Backup and replacement procedure

The verified pre-cleanup Git bundle and a convenient main-tree ZIP are stored outside the project,
in the sibling `Capstone private publication backup` folder. The bundle contains the 70 branches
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

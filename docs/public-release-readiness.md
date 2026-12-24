# Public repository readiness — updated 24 December 2026

**Purpose.** Decide whether this repository can be published without exposing material the owner
did not intend to share, and record the security fixes that need review before deployment.

**Summary.**

- **Turing College said yes in writing on 2026-12-18 (gate 7).** Its three
  conditions were met on 2026-12-24. The owner made the
  repository public the same day, and gate 6 passed. The submission repository
  `TuringCollegeSubmissions/supala-AFA.BAI.CAP.1.1` stays private and was not changed or synced.
- The first approved cleanup completed on 2026-11-24 across 70 branches, with a verified fresh clone.
  A second review found the remaining course brief and personal career notes. Their additional
  cleanup replaced GitHub history on 2026-11-26. GitHub Support deleted PRs 1 to 62 and cleared the
  cache on 2026-11-27; PRs 63 to 66 were found gone on 2026-12-24 (follow-up ticket #5146052).
- Shipment storage limits now cover every content write. Map and picture reads have deadlines and
  response-size limits. The development dependency update removes the reported minimatch advisory.
- The local conversation archive
  was not opened, changed, deleted or pushed by this work.

## Findings and disposition

The identifiers below belong to this remediation audit. They distinguish application fixes from
publication decisions; passing application tests does not clear an IP or history blocker.

| ID | What a user or owner could lose | Evidence and action | Verdict |
| --- | --- | --- | --- |
| PUB-1 | Course material could be distributed without its owner's permission. | The owner confirmed the Turing College documents must not be published. Removed both PDF handbooks and both PPTX guides from `docs/3_Course Brief/` in this branch. | Included in the first branch rewrite; cached commits and PR references remain a publication gate. |
| PUB-2 | Other publishers' reports could be redistributed without verified permission. | Removed the GS1 handbook, Utopia/Lidl PDF, Siemens/Quantis/BCG report and its summary deck. Research links remain. No redistribution permission was established. | Included in the first branch rewrite; the second review and cached-reference cleanup remain open. |
| PUB-3 | An apparently clean main page could hide restricted files in older commits or other refs. | The repository has many retained branches. A normal deletion does not remove historical blobs, PR refs, artifacts, forks or clones. | Keep private until a separately approved history cleanup or clean public snapshot is verified. Never mirror-push the owner's checkout. |
| PUB-4 | Visitors could mistake a portfolio for openly licensed software, or reuse third-party assets under the wrong terms. | No root licence exists. Several vendored skills declare MIT but do not include a local full licence file; `frontend-design` includes Apache-2.0 text. `deploy-to-vercel/Archive.zip` contains skill scripts and macOS metadata. | Unverified vendored materials were excluded in the first rewrite. Reviewed notice corrections were merged in PR #63; no root code licence was invented; the README states portfolio only, all rights reserved (owner, 2026-12-15). Since 2026-11-25 (owner, PR #64), public skills are kept and credited in `.claude/README.md`, `senior-backend` carries its MIT licence, and the owner's own and `tc-` skills are ignored. |
| SEC-1 | An account could exceed the shipment storage allowance through corrections, extracted records, evidence or conversation replies. | A shared account lock is taken before row locks; PostgreSQL measures final raw content plus JSONB text inside each transaction. Growth above 20 MiB throws and rolls back all changes in that transaction. | Merged as c870def after independent review; intake remains disabled pending its release gates. |
| SEC-2 | Known leaked credentials or vulnerable packages could enter unnoticed. | Enabled and verified secret scanning, push protection, Dependabot alerts and automatic security fixes while public, at the owner's direction. Added private reporting and `SECURITY.md`. | Dependabot remains enabled while private. Secret-scanning settings are absent and private reporting returns 404 while private; reverify on republication. |
| SEC-3 | An administrator could merge changes whose checks failed. | `Checks must pass` permits the repository-admin role to bypass; `Protect main` forbids deletion and non-fast-forward updates without bypass. | Admin bypass kept for now (owner, 2026-12-15; see step 4 below). Removing it means docs and minor session endings also use checked PRs. |
| SEC-4 | Development tools could be stalled by a crafted glob. | Updated the locked typescript-eslint chain from 8.72.1 to 8.73.0, bringing minimatch to a patched release. No new direct dependency. | npm audit reports zero advisories after update. The fix is merged on main. |
| SEC-5 | A slow or excessive upstream response could hold server resources. | Range readers now stream at most the requested bytes and reject a short response. Shared transport imposes a 15-second read deadline; public lookups and pictures use a 25-second overall deadline. Copernicus caps: token 64 KiB, catalogue 1 MiB, image 4 MiB. | Merged as c870def; recorded-response tests passed. Live upstream compatibility is not rechecked here. |
| PUB-5 | A researcher could publish vulnerability details because no reporting route is documented. | Enabled private reporting while public and added the policy. | Policy prepared; reporting form must be re-enabled/verified before public release. |

## What was checked

The code review traced the real shipment write paths, authentication wrappers, row policies and
transaction rollback. Tests execute the application's SQL in disposable PGlite databases; no
production or hosted development database was written.

- Baseline: `origin/main` at `591e0b3`, in a fresh `codex/security-remediation` worktree.
- Read current GitHub visibility, security settings, both rulesets, workflow-token permissions and
  fork-contributor approval settings. Workflow tokens default to read; workflow PR approval is
  disabled; first-time contributors require approval. CI runs on `pull_request`, with pinned
  checkout/setup-node actions and no repository secrets in that job. Maintenance jobs are separate.
- Scanned 605 main-reachable commits / 3,136 blobs for private keys, common provider/GitHub/AWS
  token forms and credential URLs. No blob was skipped for size. Four initial token-shaped matches
  disappeared after requiring a token boundary: they were substrings of documentation names, not
  confirmed credentials. This was a targeted pattern scan, not a guarantee of absence.
- GitHub returned zero open secret-scanning alerts while public. Dependabot reported the known
  minimatch advisory. Secret validity was not tested, and no secret values were printed.
- Inventoried tracked binaries, extracted text from the third-party PDFs, inspected the bundled
  deployment ZIP's member names, checked environment-template values and ignore rules. The shipment
  cocoa fixtures are explicitly documented as synthetic, including a deliberately truncated PDF.
- The owner's `Capstone_Feedback.pdf` is ignored by an exact root rule; the local file was neither opened nor committed. A local Git exclude also protects it before this branch is merged.
- README contains local commands, Node 24 minimum, configuration names, data-source credits and
  project limitations. No installation was run using live credentials. Fresh dependency install,
  tests and build use this worktree only.
- The prior audit's deployment findings remain dated evidence: protected previews, Secret
  credentials, fork deployment protection, firewall and health-endpoint headers. This audit did
  not repeat the provider inspection or claim a new live deployment review.

## Validation on the remediation branch

All 353 offline tests passed with no skips. This includes real-SQL storage refusals and success
controls, extraction rollback and retry, evidence and conversation reservation/completion limits,
and upstream deadline/size/cancellation checks. TypeScript checking, lint and the production build
passed. The built-browser secret-name/import scan and documentation-anchor check passed. Both
full and production-only `npm audit` returned zero advisories. No `.env.local` was copied, so the
bundle check did not compare real deployed credential values.

The first sandboxed build failed on a Turbopack cache rename permission, and loopback checks could
not reach their local HTTP server inside the sandbox. The same build and suite passed outside it.
No app behaviour was changed to accommodate those environment restrictions.

The closing documentation sweep inventoried and searched all 429 previously tracked Markdown
files for the affected claims, then read relevant matches. It corrected current visibility,
reference-document indexes, shipment storage behaviour and reporting guidance. Historical research
notes, shipped task records and the owner's brief were left intact. It did not revalidate their
historical measurements or every external link. Dependabot PR #60 overlaps the dependency update;
it was not modified or merged.

## Storage and availability limits that remain

The allowance is logical content across **unexpired, visible shipments**. Expired rows await the
eraser; indexes, row metadata, database overhead and backups do not count toward the 20 MiB figure.
This change preserves that existing policy. It is not a physical disk quota or a global service
quota. Accounts already over the allowance may read/replay or reduce content, but cannot grow it.

Receiving an item and extracting it are separate transactions. If extraction cannot fit, its
transaction rolls back and the original item remains pending for an idempotent retry. A lookup or
chat reply that cannot fit leaves its earlier reservation to expire under the existing retry rules.
An upstream call may already have happened. No transaction is held open across that network call.

PGlite serialises its transactions; the checks do not prove multi-connection contention behaviour
on hosted PostgreSQL. Account locks and their ordering were reviewed in code. There is no new
global anonymous-request limiter; upstream service quotas and the deployment firewall remain
separate controls. Full screenshot/OCR review, arbitrary binary secrets, all remote branch/PR
histories, Actions logs/artifacts and provider terms are not certified by this pass.

## Before any public release

The owner must choose a publication route before files are made public again. A clean public
snapshot is the least disruptive option for the private development history. A rewrite of this
repository instead needs a separately reviewed plan covering every affected branch and PR ref.
The owner chose and approved the first history rewrite on 2026-11-24; it completed that day. The second rewrite, with the [revised proposal](publication-cleanup.md#second-cleanup-prepared-25-november-2026)'s exclusions, was approved and completed on 2026-11-26.

1. PR #61 is reviewed and merged while private. Keep shipment intake off until its release
   checks and the existing migration/retention requirements are satisfied.
2. Resolve restricted historical content, including the eight removed files. Review remaining
   course-derived summaries and screenshots, personal project notes, and the owner's own and `tc-`
   agent skills still in history (see the revised proposal's table).
3. Wait for GitHub to confirm the Support cleanup. On 2026-11-26 the owner asked Support (ticket
   #5053198) to delete pull requests 1 to 66, which still point at pre-rewrite commits, and clear
   the cache. Support deleted 1 to 62 and cleared the cache on 2026-11-27. Pull requests 63 to 66
   were missed; follow-up ticket #5146052 (2026-12-14) asked for them. **Done:** on 2026-12-24
   GitHub answered "not found" for pull requests 63 to 66 and for five sampled pre-rewrite commits.
   Do not repeat it or publish
   the local archive in any clone, mirror, new repository or history rewrite.
4. Decide whether to retain admin bypass. Without it, every agent uses a branch and PR, waits for
   tests/type check/lint/build, fixes failures, and merges only after success. Documentation follows
   the same route. No agent needs an admin bypass for ordinary development. **Decided
   (owner, 2026-12-15): keep the bypass for now; it does not block publication.** Removing it
   would also refuse the minor ending of the owner's session-ending skill, which squash-merges and
   pushes to `main` without a PR, and the AGENTS.md rule that docs may go straight to `main`.
   Those change first, then the bypass is removed.
5. Decide portfolio-only versus an explicit code reuse licence. A root licence must not silently
   cover third-party materials. **Decided (owner, 2026-12-15): portfolio only.** The README says
   the original code is all rights reserved and its reuse needs permission. No licence file was
   added.
6. Recheck secret scanning, push protection, Dependabot and private reporting after the final
   visibility change. Read settings back; do not assume they survived the transition. Obtain the
   owner's explicit instruction before making any repository public.
   **Done 2026-12-24:** after the switch, all four read back as on, with no open alerts.
7. Check with Turing College, and have them confirm in writing whether this repository is to be
   kept private (owner, 2026-11-26). It stays private until that answer is in writing. On
   2026-12-14 the owner said they want the repository public and confirmed that the Turing
   College submission repository is private. On 2026-12-15 the owner accepted the recommendation
   to get that written answer, and sent the request to Turing College the same day. **Answered
   2026-12-18:** the submission repository stays private and the owner may make this one public, on
   three conditions: no API keys in the code; the study OpenRouter key is not used in an app that
   stays running publicly; and a spending limit is set before the link is shared.
   - *No keys in the code:* met. A pattern scan on 2026-12-24 of every branch and pull request on
     GitHub (803 commits, 3,732 files' versions) found only dummy local test addresses, and
     none inside the ZIP, PDF and slide files. Text shown inside pictures was not read.
   - *Not the study key:* met. The live site had been using it. On 2026-12-24 the owner put a key
     from their own OpenRouter workspace into Vercel and redeployed; the owner's screenshots show a
     live summary and that key's first two requests.
   - *A spending limit:* met, as the owner confirmed on 2026-12-24: the new key has a limit and
     auto top-up is off, so the credit balance is a second cap. The session did not see either.

## References

These sources explain the platform behaviour; they do not establish permission to republish any
particular third-party document.

- [GitHub: changing repository visibility](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility).
- [GitHub: repository licensing](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository).
- [GitHub: private vulnerability reporting](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/configure-vulnerability-reporting/configure-for-a-repository).
- [minimatch advisory](https://github.com/advisories/GHSA-g3hv-75wg-m249).

## Publication cleanup preparation

The owner approved removing course instructions and grading rubrics while retaining original project work, excluding unverifiable third-party materials with a private backup, and replacing the four landing-page raster assets whose origin could not be confirmed. On 2026-11-26 the owner confirmed the hero picture, `field-atlas.jpg`, as an OpenAI ImageGen illustration, and it is back on the landing page. The existing local repository remains a private backup. See [the cleanup proposal](publication-cleanup.md) and [asset provenance](../public/brand/README.md).

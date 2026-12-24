# Security reports

**Purpose.** Give people a way to report a security problem without exposing accounts, credentials
or shipment information in a public discussion.

**Summary.**

- Report against the current `main` branch or the live Deforest Lens application.
- Use GitHub's
  [private vulnerability report form](https://github.com/palasuhas/eudr-plot-evidence/security/advisories/new).
- If the form is unavailable, contact the maintainer privately. Do not put vulnerability details in
  an ordinary issue or pull request.

## What to include

Describe the affected feature, the expected and observed behaviour, and the smallest reproduction
using synthetic data. Include the commit or deployment tested. Redact credentials, cookies,
personal information and other people's records. Do not test destructive actions against the
live service or access another person's data.

## Publication gate

Right after the repository becomes public, verify that private vulnerability reporting, secret
scanning and push protection are enabled. They were enabled while public on 2026-11-24, but their
availability changed when the repository became private. See the
[readiness audit](docs/public-release-readiness.md) for the remaining blockers.

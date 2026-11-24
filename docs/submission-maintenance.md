# Maintenance workflows in the submission repository

**Purpose.** The course submission keeps the project's source available for review without running
another set of database cleanup and backup jobs. This prevents repeated failure emails from jobs
that have no database or storage credentials in this repository.

**Summary.**

- On 2026-11-24, at the owner's request, three maintenance workflows were disabled in
  `TuringCollegeSubmissions/supala-AFA.BAI.CAP.1.1` through GitHub Actions settings.
- The `checks` workflow remains enabled for source validation.
- The original `palasuhas/eudr-plot-evidence` repository's settings were not changed.
- The workflow files remain in source control; disabling is a repository setting, not a YAML edit.

## Why the emails repeated

The submission copy had active schedules without the credentials needed to run them. Each new
scheduled failure could produce another GitHub notification.

| Workflow | Schedule (UTC) | Confirmed failure |
| --- | --- | --- |
| Erase expired preview shipments | Hourly, minute 17 | `PREVIEW_INTAKE_ERASER_URL` was empty; the required-value check exited before any SQL ran. |
| Erase expired shipments | Every six hours, minute 47 | `ERASER_DATABASE_URL`, passed as `DATABASE_URL`, was empty; the required-value check failed. |
| backup | Daily, 02:30 | Database and R2 settings were empty; `pg_dump` attempted a local connection and failed before upload or account erasure. |

Evidence: [preview cleanup failure](https://github.com/TuringCollegeSubmissions/supala-AFA.BAI.CAP.1.1/actions/runs/45364836751),
[production cleanup failure](https://github.com/TuringCollegeSubmissions/supala-AFA.BAI.CAP.1.1/actions/runs/45343586577),
and [backup failure](https://github.com/TuringCollegeSubmissions/supala-AFA.BAI.CAP.1.1/actions/runs/45313135460).

## What was verified

GitHub's workflow API reported `disabled_manually` for `backup.yml`, `intake-expiry.yml` and
`preview-intake-expiry.yml` after the change, and `active` for `checks.yml`. No workflow runs were
in progress at that check. Recent cleanup runs in the original project repository were successful.

Future email delivery was not observed. Previously queued notifications may still arrive. The
three maintenance workflows in the submission repository cannot run while disabled, including by manual dispatch.

## Re-enabling maintenance

Enable these jobs in the submission repository only if that copy becomes an independently operated deployment with
its own database and storage. Configure the required repository or `backup` environment secrets
for that deployment first, then enable the intended workflows from the Actions tab and verify a
manual run. Do not copy production credentials merely to silence submission notifications.

A source sync does not record or reproduce these GitHub settings. After moving to another
repository, check its workflow states separately; the workflow files still contain their schedules.

## Keeping both repositories in sync

The owner requires identical documentation in `palasuhas/eudr-plot-evidence` and
`TuringCollegeSubmissions/supala-AFA.BAI.CAP.1.1` (2026-11-24). This includes the README, status,
this record and the course brief `CAP_afa.md`, copied unchanged from the submission repository.
Shared wording names each repository explicitly, so the same text is accurate in both.

| Workflow | Original project repository | Submission repository |
| --- | --- | --- |
| checks | Enabled | Enabled |
| backup | Enabled | Disabled |
| Erase expired shipments | Enabled | Disabled |
| Erase expired preview shipments | Enabled | Disabled |

Keep the workflow YAML files identical too. The maintenance difference lives only in GitHub's
per-repository workflow settings. Land documentation changes in the original repository, merge
that committed work into the submission repository without rewriting its history, then compare
the tracked documentation blobs in both `main` branches. Do not maintain separate versions of
the same note. Recheck workflow states after a sync; do not enable submission maintenance.

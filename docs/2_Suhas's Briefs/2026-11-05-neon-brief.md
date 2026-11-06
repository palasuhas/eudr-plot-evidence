# New capstone project: [PROJECT NAME]

## What this is

I'm starting a new capstone project: Refer to the documentation. Its users are
mostly in Germany. The stack is Next.js on Vercel, with Neon Postgres as the database.
Ask me anything about the idea you can't work out from this. Don't guess.

## Before any code

1. Read the official Neon page for each thing you're about to use (links at the end). The
   installed package version and these docs beat what you remember. Neon's full docs index for
   agents is https://neon.com/docs/llms.txt
2. Write the design and the plan first, and wait for my approval before building.
3. Nothing happens on my behalf. I create the Neon account, its projects and branches, and the
   Vercel project, and I paste every key into `.env.local` and Vercel myself. You write the
   step-by-step and a check for each step.

## How to use Neon

- **Free plan limits.** 100 projects, 1 GB of storage per project, 100 compute hours per project a
  month, and the database sleeps after 5 idle minutes. Design within those, and tell me before
  anything would need a paid plan.
- **Region.** Pick the Neon region nearest the users and put the Vercel function region beside it
  in `vercel.json`. If one ever moves, both move.
- **Connecting.** The app uses the pooled connection string; migrations use the direct one. Follow
  Neon's Next.js and Vercel guides for the driver.
- **Branches.** Production is the main branch. Local development and Vercel previews each get their
  own branch, filled from seed data, never copied from production's real users. A preview must
  never be able to reach production data.
- **Migrations.** Every schema change is a migration file in the repo. You may apply one to a
  development branch and show its check passing there. Only I apply one to production. Every table
  gets row-level security.
- **Stay portable.** Plain Postgres through a standard ORM or driver. Don't use Neon Auth, the Data
  API or Neon Functions without asking me first, so that leaving Neon later is just a database copy.
  Ask me before choosing a sign-in method.
- **Files.** If the project stores files, use S3-protocol storage. Try Neon Object Storage on a
  development branch first, because it supports only part of S3. If it doesn't fit, ask me;
  Cloudflare R2 and Vercel Blob are the fallbacks.
- **Backups.** The free plan can undo only the last 6 hours. Set up a nightly `pg_dump` copy to
  storage I control, and test restoring it once.
- **Don't burn the compute hours.** An uptime check or scheduled job must call a route that doesn't
  touch the database, or it keeps the database awake all month.
- **Security.** Connection strings live only in `.env.local` (git-ignored) and Vercel's environment
  variables, never in the repo or in browser code. Where the framework allows, the app connects
  with its own role holding only the rights it needs, not the owner role. Every input is checked
  on the server. Before launch, go through Neon's production checklist with me.

## Done for the setup means

- A local run, a preview and production each reach their own branch, shown by a test row that
  appears in one and not the others.
- The README says which branch each environment uses and where its values come from.
- Anything not verified is written down.

## Official Neon documentation

- Docs index for agents: https://neon.com/docs/llms.txt
- Signing up: https://neon.com/docs/get-started/signing-up
- Plans and limits: https://neon.com/docs/introduction/plans
- Regions: https://neon.com/docs/introduction/regions
- Next.js guide: https://neon.com/docs/guides/nextjs
- Vercel integration: https://neon.com/docs/guides/vercel-overview
- Connection pooling: https://neon.com/docs/connect/connection-pooling
- Serverless driver: https://neon.com/docs/serverless/serverless-driver
- ORMs: https://neon.com/docs/get-started/orms
- Branching: https://neon.com/docs/introduction/branching
- Managing branches: https://neon.com/docs/manage/branches
- Preview branches with GitHub Actions: https://neon.com/docs/guides/branching-github-actions
- Scale to zero: https://neon.com/docs/introduction/scale-to-zero
- Row-level security: https://neon.com/docs/guides/row-level-security
- Roles: https://neon.com/docs/manage/roles
- Backups: https://neon.com/docs/postgres/backup-restore/backups
- Restore window: https://neon.com/docs/postgres/backup-restore/history-window
- Backing up with pg_dump: https://neon.com/docs/manage/backup-pg-dump
- Object Storage: https://neon.com/docs/storage/overview
- S3 compatibility: https://neon.com/docs/storage/s3-compatibility
- Security overview: https://neon.com/docs/security/security-overview
- Production checklist: https://neon.com/docs/get-started/production-checklist

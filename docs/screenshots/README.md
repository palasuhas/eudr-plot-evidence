# Screenshots

**Purpose.** The design is judged against what the app actually looked like when it was built, not
against the mockups it started from. This folder is that record: the app as built, one folder per
body of work, so anyone can see how a screen looked and why it changed.

**Summary.**

- One folder per body of work, in the order it was built, named for the plan that produced it. The
  folder, not only the date in the name, says what a shot belongs to.
- A shot made on purpose is named `YYYY-MM-DD-what-it-shows.png`. A raw capture dropped in as
  feedback keeps the name the operating system gave it (`Screenshot YYYY-MM-DD HHMMSS.png`), and the
  folder places it.
- Where one day carried two bodies of work, the date alone cannot place a shot, and the folder has to.

→ [`../decisions/process.md#the-screenshots-are-filed-by-the-work-not-only-by-the-date`](../decisions/process.md#the-screenshots-are-filed-by-the-work-not-only-by-the-date)

No screenshots yet. The first folder arrives with the first plan that builds a screen, and one row per
folder is added here with its first shot.

| Folder | Plan | What is in it |
|---|---|---|

**Where two folders are easy to confuse, write the tell into this file:** the one visible difference
that says which build a shot came from. It is found by opening the screenshots, not by reading the
dates.

The design is judged against these, not against the mockups in `../reference/`, which fix layout
only. A shot a driver script takes is only as fresh as the server under it: a fresh production build
on a throwaway port, as [`../../scripts/shoot.mjs`](../../scripts/shoot.mjs) does.

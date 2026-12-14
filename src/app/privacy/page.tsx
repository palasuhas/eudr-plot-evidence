/**
 * PURPOSE
 *
 *   Tells a person, in plain words, what Deforest Lens keeps about them, where, for how long, who else can
 *   see it, and how to erase it. It also says what Deforest Lens's two hosts promise about personal data on
 *   the free plans Deforest Lens runs on, including where their published terms leave a gap.
 *
 * SUMMARY
 *
 *   - Without an account, only temporary sign-in attempt counts are kept. With one: the email address, the password's hash,
 *     sign-in records, the plots the person saves with each result, and a daily count of AI
 *     requests. The separate shipment preview, where enabled, keeps temporary review records.
 *   - Where: Neon's database and file storage in Frankfurt, reached by Deforest Lens's servers in Frankfurt on
 *     Vercel. A first save of a drawn, pasted or uploaded plot keeps its plot file (task 26, DR3-6).
 *   - Saved plots remain until deletion or erasure after 12 months of account inactivity; backups
 *     for up to 30 days more. Shipment access expires at 24 hours; cleanup removes the records later.
 *   - Who else: Neon, Vercel, the backup store and the job that fills it, and the outside services
 *     the method page names.
 *   - What Neon's and Vercel's terms say for free plans, read on the dates given.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The terms were read on 2026-11-18 (plan 4, task 9's row): Neon's DPA page, updated
 *   14 October 2026; Neon's terms, updated 14 October 2026; Vercel's DPA, updated 17 March 2026;
 *   Vercel's terms, updated 19 October 2026. A change to any of them is not followed automatically.
 *   The facts about Deforest Lens itself come from the code: migrations 0001 to 0010, src/lib/auth.ts,
 *   src/lib/storage.ts, .github/workflows/backup.yml and db/jobs/erase-inactive.mjs.
 *   Neon's "S3 compatibility" page says DeleteObject soft-deletes; how long a soft-deleted file
 *   stays recoverable is not stated, and the owner is asking Neon (PR #10 review, SA10-6).
 *
 * → ../account/page.tsx, ../method/page.tsx, ../../lib/method.ts
 * → ../../../docs/plans/4-finish/finish-tasks.md
 */
import type { Metadata } from "next";
import { MoveLink } from "@/components/MoveLink";
import { HEADING, PAGE, READING_PAGE } from "@/components/page-looks";
import { LINK, READING } from "@/components/ui";
import { INACTIVE_ERASED, PRIVACY } from "@/lib/wording";

export const metadata: Metadata = {
  title: "Privacy · Deforest Lens",
  description: "What Deforest Lens keeps about you, where, for how long, who else sees it, and how to delete it.",
};

const H2 = "mt-8 text-17 font-semibold";
const P = "mt-2 text-body";
const LIST = "mt-2 flex max-w-prose list-disc flex-col gap-1 pl-5 text-body";

export default function Privacy() {
  return (
    <main id="main" className={`${PAGE} ${READING_PAGE} ${READING}`} data-privacy>
      <header className={HEADING}><h1>{PRIVACY}</h1></header>
      <p className={P}>
        You can look up plots, check files and read the maps without an account. Then Deforest Lens keeps
        nothing about you or your plots once it has answered, except, for a short while, a count of
        sign-in or sign-up attempts from your internet address if you try one.
      </p>

      <h2 className={H2}>What is kept if you make an account</h2>
      <ul className={LIST}>
        <li>Your email address, and your password in a scrambled form (a hash) that cannot be read back.</li>
        <li>Records of when you signed in, so Deforest Lens knows you are still signed in. Signing out removes them.</li>
        <li>The date your account was last used, so an unused account can be erased.</li>
        <li>Each plot you choose to save: its name, its outline and each result saved for it, with the date and the version of Deforest Lens that made it. Nothing is saved unless you press Save.</li>
        <li>When you first save a plot you drew, pasted or uploaded, the plot file it was looked up from, exactly as you sent it, so the evidence shows what was checked; for one plot picked from a file holding several, Deforest Lens&apos;s copy of that one plot. Only you can download it again. A circle typed in, or a later &quot;Look up again&quot;, keeps no file.</li>
        <li>How many AI requests you made each day, so the daily limit can be kept.</li>
        <li>For a short while, how many sign-in attempts came from your internet address, to slow down anyone guessing passwords.</li>
      </ul>

      <h2 className={H2}>Where it is kept</h2>
      <p className={P}>
        In a database run by Neon, in Frankfurt, Germany, and the plot files in Neon&apos;s private
        file storage in Frankfurt beside it. Deforest Lens&apos;s servers, run by Vercel, are in Frankfurt too. A copy of the database is made each night for backups and kept in a private
        Cloudflare R2 storage bucket. That backup excludes shipment records, sign-in sessions,
        verification records and sign-in attempt counts.
      </p>

      <h2 className={H2}>How long it is kept</h2>
      <p className={P}>
        Until you delete it. {INACTIVE_ERASED} Deleting a plot or your account deletes its files
        too, but Neon&apos;s documentation says a deleted file is first only marked as deleted, and
        it does not say for how long such a file can still be recovered, so it may stay in
        Neon&apos;s storage for a while after you delete it. Each nightly backup holds the database, not the files,
        and is deleted after 30 days, so something you deleted can remain in a backup for up to 30
        days, and is never used again unless the database has to be restored.
      </p>

      <h2 className={H2}>The separate shipment preview</h2>
      <p className={P}>
        Where the signed-in shipment preview is enabled, adding a file or pasted note stores it
        in Neon&apos;s database, separately from saved plot files. It also keeps source passages,
        suggested and confirmed places, lookup results, citations and conversation records.
        These records are stored when you use the preview, without pressing Save on a plot.
        After extraction finishes, the raw upload bytes are cleared; the extracted records remain.
      </p>
      <p className={P}>
        Access ends 24 hours after the shipment batch is created. Separate cleanup jobs are
        scheduled hourly on preview and every six hours on production once enabled. Expired
        records remain in the database until cleanup succeeds; a late or missed run delays
        deletion. Deleting your account also deletes its shipment records. Nightly backups
        exclude them, but how long Neon&apos;s own recovery copies retain them still needs
        confirmation. Hosted physical deletion still needs verification, so this preview is
        restricted to synthetic shipments.
      </p>
      <p className={P}>
        For shipment follow-up questions, the model receives only fixed categories and allowed
        retrieval operations. Supplier text, coordinates, filenames and your question stay with
        the app. Code reads the permitted records and writes the cited answer.
      </p>

      <h2 className={H2}>Who else sees it</h2>
      <ul className={LIST}>
        <li>Neon stores the database. Vercel runs Deforest Lens&apos;s servers and sees every request to the site. Cloudflare stores the backups, and GitHub runs the nightly job that makes them.</li>
        <li>
          When you look up a plot, a few outside services learn roughly where it is, but never who
          you are. <MoveLink href="/method#services" className={LINK}>Sources and method</MoveLink> names each one and what it learns.
        </li>
        <li>
          If you press one of the AI buttons, OpenRouter and the AI model behind it receive what that
          button sends, which never includes your email. One action sends where a plot is: when
          Deforest Lens&apos;s own code cannot read the coordinates in what you pasted or dropped on the
          lookup page, “Look up” sends the lines of that text with numbers or directions, and the page
          says so under the box before you press it. The other lines go no further than Deforest
          Lens&apos;s server, which drops them. No other button sends a plot&apos;s location or its name.{" "}
          <MoveLink href="/method#ai" className={LINK}>Sources and method</MoveLink> lists what each button sends.
        </li>
        <li>Nobody else. Deforest Lens does not sell, share or show your data to anyone.</li>
      </ul>

      <h2 className={H2}>What Neon and Vercel promise, on the free plans Deforest Lens uses</h2>
      <p className={P}>
        Under the EU&apos;s data protection law (GDPR), a service that holds personal data for
        someone else normally signs a data processing agreement saying how it looks after that
        data. Deforest Lens runs on Neon&apos;s Free plan and Vercel&apos;s free Hobby plan. Here is what each
        publishes, read on 18 November 2026:
      </p>
      <ul className={LIST}>
        <li>
          <strong className="font-medium text-ink">Neon.</strong> Its data processing agreement page
          (updated 14 October 2026) covers its &ldquo;Self Service Plans&rdquo; and is accepted by
          using the service. It does not say whether the Free plan counts as one. The contract is
          with Databricks, Neon&apos;s parent company.
        </li>
        <li>
          <strong className="font-medium text-ink">Vercel.</strong> Its data processing addendum
          (updated 17 March 2026) names customers on its Pro and Enterprise plans, not the Hobby
          plan. Its terms (updated 19 October 2026) say the Hobby plan is for personal or
          non-commercial use, and that Vercel may use a Hobby customer&apos;s content to train its
          AI models. Whether that content includes what visitors send to a site is not spelled out.
        </li>
      </ul>
      <p className={P}>
        So neither host clearly promises a data processing agreement for the plan Deforest Lens is on. Deforest Lens is a
        student project; if that matters to you, use it without an account.
      </p>

      <h2 className={H2}>How to delete it</h2>
      <p className={P}>
        Sign in, open <MoveLink href="/account" className={LINK}>your account</MoveLink>, and press
        &ldquo;Delete my account and data&rdquo;. It erases your account, your sign-in records, every
        saved plot, result and plot file, your shipment records and your AI request counts. The file-storage
        recovery limitation described above still applies. A single plot can be
        deleted from <MoveLink href="/plots" className={LINK}>My plots</MoveLink>.
      </p>
    </main>
  );
}

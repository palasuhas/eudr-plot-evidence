/**
 * PURPOSE
 *
 *   Where a person makes a Deforest Lens account, so they can save plots and come back to them. It says
 *   before they start that Deforest Lens sends no email, so a forgotten password cannot be reset.
 *
 * SUMMARY
 *
 *   - An email address and a password; no name, no email check.
 *   - Says plainly: no password reset; a forgotten password means a new account.
 *   - Links to sign in for someone who already has an account.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   No password reset
 *     The owner left out email sending (plan 4, "Deliberately not in this plan"); task 7's done-when
 *     asks the page to say so. The privacy page is linked here (task 9).
 *
 * → ../../components/AccountForm.tsx
 * → ../../../docs/plans/4-finish/finish-tasks.md
 */
import type { Metadata } from "next";
import Link from "next/link";
import { AccountForm } from "@/components/AccountForm";
import { LINK, TILE } from "@/components/ui";
import { PRIVACY } from "@/lib/wording";

export const metadata: Metadata = {
  title: "Create an account · Deforest Lens",
  description: "An account keeps the plots you save.",
};

export default function SignUp() {
  return (
    <main id="main" className="w-full max-w-6xl px-6 pt-5 pb-10">
      <section data-account-card className={`${TILE} max-w-md p-6`}>
        <h1 className="text-24 font-semibold">Create an account</h1>
        <p className="text-body">
          An account keeps the plots you save. You need only an email address and a password.
        </p>
        <p className="text-body" data-no-reset>
          This app sends no email, so it cannot check your address and there is no password reset. If you
          forget your password, make a new account.
        </p>
        <p className="text-body" data-privacy-link>
          What is kept, where and for how long:{" "}
          <Link href="/privacy" className={LINK}>
            {PRIVACY}
          </Link>
          .
        </p>
        <AccountForm mode="sign-up" />
        <p className="mt-2 text-body">
          Already have an account?{" "}
          <Link href="/sign-in" className={LINK}>
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}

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
 *   - Links to sign in for someone who already has an account, keeping the page to return to.
 *   - Someone already signed in is told so instead of an empty form, and a new account lands back
 *     on the page the person came from (review PR14-2, PR14-3; shared with the sign-in page in
 *     ../../components/SignedInOrForm.tsx).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   No password reset
 *     The owner left out email sending (plan 4, "Deliberately not in this plan"); task 7's done-when
 *     asks the page to say so. The privacy page is linked here (task 9).
 *
 * → ../../components/SignedInOrForm.tsx, ../../components/AccountForm.tsx
 * → ../../../docs/plans/4-finish/finish-tasks.md
 */
import type { Metadata } from "next";
import { AccountEntry } from "@/components/AccountEntry";

export const metadata: Metadata = {
  title: "Create an account · Deforest Lens",
  description: "An account keeps the plots you save.",
};

export default function SignUp({ searchParams }: PageProps<"/sign-up">) {
  return <AccountEntry mode="sign-up" searchParams={searchParams} />;
}

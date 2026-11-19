/**
 * PURPOSE
 *
 *   Where a person with a Deforest Lens account signs in, so the plots they saved are theirs to see again.
 *
 * SUMMARY
 *
 *   - An email address and a password.
 *   - Links to make an account, and says a forgotten password cannot be reset.
 *
 * → ../../components/AccountForm.tsx
 * → ../../../docs/plans/4-finish/finish-tasks.md
 */
import type { Metadata } from "next";
import Link from "next/link";
import { AccountForm } from "@/components/AccountForm";
import { LINK, TILE } from "@/components/ui";

export const metadata: Metadata = {
  title: "Sign in · Deforest Lens",
  description: "Sign in to see the plots you saved.",
};

export default function SignIn() {
  return (
    <main id="main" className="w-full max-w-6xl px-6 pt-5 pb-10">
      <section data-account-card className={`${TILE} max-w-md p-6`}>
        <h1 className="text-24 font-semibold">Sign in</h1>
        <AccountForm mode="sign-in" />
        <p className="mt-2 text-body">
          No account yet?{" "}
          <Link href="/sign-up" className={LINK}>
            Create one
          </Link>
          . There is no password reset: a forgotten password means a new account.
        </p>
      </section>
    </main>
  );
}

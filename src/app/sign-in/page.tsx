/**
 * PURPOSE
 *
 *   Where a person with a Deforest Lens account signs in, so the plots they saved are theirs to see again.
 *
 * SUMMARY
 *
 *   - An email address and a password.
 *   - Signing in returns the person to the page they came from, when that is one of the pages a
 *     sign-in link is built for (review PR12-N2, PR14-SEC-1); otherwise to the lookup page.
 *   - Someone already signed in is told so, with the address they are signed in as, instead of an
 *     empty form (review PR12-N3).
 *   - Links to make an account, keeping the page to return to, and says a forgotten password
 *     cannot be reset.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   ?next= and the signed-in check
 *     Both in ../../components/SignedInOrForm.tsx, shared with the sign-up page, on the server.
 *
 * → ../../components/SignedInOrForm.tsx, ../../lib/sign-in-path.ts
 * → ../../../scripts/sign-in-path.test.mjs
 * → ../../../docs/plans/4-finish/finish-tasks.md
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SignedInOrForm } from "@/components/SignedInOrForm";
import { LINK, TILE } from "@/components/ui";

export const metadata: Metadata = {
  title: "Sign in · Deforest Lens",
  description: "Sign in to see the plots you saved.",
};

export default function SignIn({ searchParams }: PageProps<"/sign-in">) {
  return (
    <main id="main" className="w-full max-w-6xl px-6 pt-5 pb-10">
      <section data-account-card className={`${TILE} max-w-md p-6`}>
        <h1 className="text-24 font-semibold">Sign in</h1>
        <Suspense fallback={null}>
          <SignedInOrForm
            mode="sign-in"
            searchParams={searchParams}
            other={(href) => (
              <p className="mt-2 text-body">
                No account yet?{" "}
                <Link href={href} className={LINK}>
                  Create one
                </Link>
                . There is no password reset: a forgotten password means a new account.
              </p>
            )}
          />
        </Suspense>
      </section>
    </main>
  );
}

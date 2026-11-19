/**
 * PURPOSE
 *
 *   The working part of the sign-in and sign-up pages. Someone already signed in is told so, with
 *   the address they are signed in as, instead of an empty form (review PR12-N3, PR14-3). Anyone
 *   else gets the form, and after it they land back on the page they came from (PR12-N2, PR14-2),
 *   including when they go from one form to the other first.
 *
 * SUMMARY
 *
 *   - Reads the page to return to from the address, checked by ../lib/sign-in-path.ts.
 *   - Signed in: one sentence. Otherwise: the form, which returns to that page.
 *   - The link to the other form carries the same page, so "No account yet?" keeps it.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Server component, inside each page's Suspense: the session and the address are read per
 *   request. A visitor with no session cookie is answered without the database (../lib/auth.ts),
 *   so the form shows at once; an account that cannot be read shows the form, as signing in is
 *   then the way to find out.
 *   other(href)
 *     The page's own sentence around the link to the other form; only the link's address is built
 *     here.
 *
 * → ../app/sign-in/page.tsx, ../app/sign-up/page.tsx, ./AccountForm.tsx, ../lib/sign-in-path.ts
 * → ../../scripts/sign-in-path.test.mjs
 */
import type { ReactNode } from "react";
import { headers } from "next/headers";
import { AccountForm } from "./AccountForm";
import { orUnreachable, signedInUser } from "@/lib/auth";
import { accountHref, ownPath } from "@/lib/sign-in-path";
import { alreadySignedIn } from "@/lib/wording";

export async function SignedInOrForm({ mode, searchParams, other, intercepted }: {
  mode: "sign-in" | "sign-up";
  intercepted: boolean;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  other: (href: string) => ReactNode;
}) {
  const then = ownPath((await searchParams).next);
  const user = await orUnreachable(signedInUser(await headers()), `${mode} page`);
  return (
    <>
      {user && user !== "unreachable" ? (
        <p className="mt-2 text-body" data-sign-in="signed-in">
          {alreadySignedIn(user.email)}
        </p>
      ) : (
        <AccountForm mode={mode} then={then} intercepted={intercepted} />
      )}
      {other(accountHref(mode === "sign-in" ? "/sign-up" : "/sign-in", then))}
    </>
  );
}

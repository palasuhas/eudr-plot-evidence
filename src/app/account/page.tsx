/**
 * PURPOSE
 *
 *   The signed-in person's account: which address they are signed in with, how long an unused
 *   account is kept, and the one button that erases the account and everything saved under it.
 *
 * SUMMARY
 *
 *   - The account's email address, and that an account unused for 12 months is erased without a
 *     warning first.
 *   - "Delete my account and data", after the password and a confirmation.
 *   - Signed out: a line saying to sign in.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The session is read inside Suspense, as ../plots/page.tsx does (cacheComponents).
 *
 * → ../../components/DeleteAccount.tsx, ../privacy/page.tsx, ../../lib/auth.ts
 */
import type { Metadata } from "next";
import { MoveLink } from "@/components/MoveLink";
import { headers } from "next/headers";
import { Suspense } from "react";
import { orUnreachable, signedInUser } from "@/lib/auth";
import { DeleteAccount } from "@/components/DeleteAccount";
import { LINK, READING } from "@/components/ui";
import { ACCOUNT, ACCOUNT_UNREACHABLE, DELETE_ACCOUNT, INACTIVE_ERASED, PRIVACY, READING_ACCOUNT, SIGN_IN_FOR_ACCOUNT } from "@/lib/wording";
import { LockIcon } from "@/components/icons";
import { HEADING, NOTICE, NOTICE_ICON, PAGE, READING_PAGE } from "@/components/page-looks";
import { signInHref } from "@/lib/sign-in-path";
import { Loading } from "@/components/Loading";

export const metadata: Metadata = {
  title: "Your account · Deforest Lens",
  description: "Your account, and how to delete it with everything saved under it.",
  robots: { index: false },
};

export default function AccountPage() {
  return (
    <main id="main" className={`${PAGE} ${READING_PAGE} ${READING}`}>
      <header className={HEADING}><h1>{ACCOUNT}</h1></header>
      <Suspense fallback={<Loading>{READING_ACCOUNT}</Loading>}>
        <Account />
      </Suspense>
    </main>
  );
}

async function Account() {
  const user = await orUnreachable(signedInUser(await headers()), "account page");
  if (user === "unreachable") return <p className="mt-1 text-body" data-account-page="unreachable">{ACCOUNT_UNREACHABLE}</p>;
  if (!user) {
    return (
      <div className={NOTICE_ICON} data-account-page="signed-out">
        <LockIcon aria-hidden="true" /><p>
        <MoveLink href={signInHref("/account")} className={LINK}>Sign in</MoveLink> {SIGN_IN_FOR_ACCOUNT}</p>
      </div>
    );
  }
  return (
    <div className="mt-2 flex flex-col gap-6" data-account-page="signed-in">
      <p className={NOTICE}>
        Signed in as <span className="font-medium text-ink">{user.email}</span>. {INACTIVE_ERASED}{" "}
        <MoveLink href="/privacy" className={LINK}>{PRIVACY}</MoveLink>
      </p>
      <section className="flex flex-col gap-3 pt-5">
        <h2 className="text-17 font-semibold">{DELETE_ACCOUNT}</h2>
        <DeleteAccount />
      </section>
    </div>
  );
}

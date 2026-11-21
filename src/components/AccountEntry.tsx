/**
 * PURPOSE
 *   Show the same sign-in and registration forms for a link from the app and a direct visit.
 *
 * SUMMARY
 *   Switching forms keeps the requested destination and the page behind the dialog.
 *
 * THE DETAIL, FOR DEVELOPERS
 *   Inside the app, replace the history entry when switching forms so one Back closes the dialog.
 *   On a direct visit load the canonical page to avoid opening a second dialog over the first.
 */
import Link from "next/link";
import { MoveLink } from "./MoveLink";
import { Suspense } from "react";
import { PRIVACY } from "@/lib/wording";
import { AccountFrame } from "./AccountFrame";
import { SignedInOrForm } from "./SignedInOrForm";
import { LINK } from "./ui";

export function AccountEntry({ mode, searchParams, intercepted = false }: {
  mode: "sign-in" | "sign-up";
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  intercepted?: boolean;
}) {
  const signingIn = mode === "sign-in";
  const title = signingIn ? "Sign in" : "Create an account";
  return (
    <AccountFrame title={title} intercepted={intercepted}>
      {!signingIn && <>
        <p className="text-body">
          An account keeps the plots you save. You need only an email address and a password.
        </p>
        <p className="text-body" data-no-reset>
          This app sends no email, so it cannot check your address and there is no password reset. If you
          forget your password, make a new account.
        </p>
        <p className="text-body" data-privacy-link>
          What is kept, where and for how long:{" "}
          <MoveLink href="/privacy" className={LINK}>{PRIVACY}</MoveLink>.
        </p>
      </>}
      <Suspense fallback={null}>
        <SignedInOrForm
          mode={mode}
          intercepted={intercepted}
          searchParams={searchParams}
          other={(href) => (
            <p className="mt-2 text-body">
              {signingIn ? "No account yet? " : "Already have an account? "}
              {intercepted
                ? <Link href={href} replace scroll={false} className={LINK}>{signingIn ? "Create one" : "Sign in"}</Link>
                : <a href={href} className={LINK}>{signingIn ? "Create one" : "Sign in"}</a>}
              {signingIn && ". There is no password reset: a forgotten password means a new account."}
            </p>
          )}
        />
      </Suspense>
    </AccountFrame>
  );
}

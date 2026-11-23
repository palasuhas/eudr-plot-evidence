"use client";
/**
 * PURPOSE
 *
 *   When a signed-out visitor presses something that needs an account, such as Summarise or Save,
 *   they are asked to sign in, and once they have, the thing they pressed carries on by itself,
 *   with the page underneath as they left it. If they close the sign-in window instead, it is
 *   forgotten.
 *
 * SUMMARY
 *
 *   - One remembered press for the whole page: a newer press replaces an older one, so an old press
 *     can never run later behind a new one (review of PR #50, M1).
 *   - Leaving the sign-in or sign-up page without signing in forgets it, however it was left.
 *   - It grants nothing: every server route checks the session itself.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   `pending` lives in the module, not the hook, so every caller shares the one slot; only the hook
 *   instance that set it runs it, and unmounting that instance clears it.
 *   AUTHENTICATED is sent by ./AccountForm.tsx before it goes Back, so the move off /sign-in that
 *   follows a success is told apart from a cancel. The path effect does the forgetting: it sees
 *   every way off the sign-in pages, a Back, a link or a replace.
 *   The caller still checks that its draft or result is the same one (an AbortSignal it holds).
 *
 * → ./AccountForm.tsx, ./useLookupIntake.ts, ./PlotConversation.tsx, ./SavePlot.tsx
 */
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAccount } from "./Account";
import { signInHref } from "@/lib/sign-in-path";

export const AUTHENTICATED = "deforest:authenticated";

const ACCOUNT_PAGES = ["/sign-in", "/sign-up"];
let pending: { owner: object; action: () => void; accepted: boolean } | null = null;
if (typeof window !== "undefined") window.addEventListener(AUTHENTICATED, () => { if (pending) pending.accepted = true; });

export function useSignInAction() {
  const account = useAccount();
  const router = useRouter();
  const path = usePathname();
  const [owner] = useState(() => ({}));
  useEffect(() => () => { if (pending?.owner === owner) pending = null; }, [owner]);
  useEffect(() => {
    if (!pending || pending.owner !== owner || ACCOUNT_PAGES.includes(path)) return;
    if (!pending.accepted) { pending = null; return; }
    if (!account) return;
    const { action } = pending;
    pending = null;
    action();
  }, [account, path, owner]);
  return (action: () => void) => {
    if (account) return action();
    pending = { owner, action, accepted: false };
    router.push(signInHref(path), { scroll: false });
  };
}

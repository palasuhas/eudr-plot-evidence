"use client";

/**
 * PURPOSE
 *   Keep the privacy policy and a short explanation within reach while the workspace scrolls.
 * SUMMARY
 *   The footer shortens on phones and identifies the current page for screen readers.
 * THE DETAIL, FOR DEVELOPERS
 *   The root layout keeps the footer outside the scrolling pane. The current path is read here
 *   so the Privacy link follows client-side navigation.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PRIVACY } from "@/lib/wording";
import { LockIcon } from "./icons";
import { Note } from "./Note";

export function AppFooter({signedIn=false}:{signedIn?:boolean}) {
  const path = usePathname();
  if (path === "/") return null;
  return (
    <footer data-app-footer className="app-footer">
      <span aria-hidden="true"><LockIcon /></span>
      <span className="max-md:hidden">Plots are saved only when you choose.</span>
      {!signedIn && <Link href="/sign-in" className="underline underline-offset-4">Sign in</Link>}
      <Link
        href="/privacy"
        aria-current={path === "/privacy" ? "page" : undefined}
        className="rounded-control underline decoration-line underline-offset-4 hover:text-ink hover:decoration-current aria-[current=page]:text-ink aria-[current=page]:decoration-current"
      >
        {PRIVACY}
      </Link>
      <Note name="About this app">
        What public forest maps say about a farm plot since the end of 2020, with every source
        named. It shows what each map says; the conclusion is yours.
      </Note>
    </footer>
  );
}

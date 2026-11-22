"use client";

/**
 * PURPOSE
 *   Keep the privacy policy within reach while the workspace scrolls, and say in one line that
 *   nothing is saved unless the person chooses.
 * SUMMARY
 *   The footer shortens on phones and identifies the current page for screen readers. Its "About
 *   this app" note went (owner, 2026-11-22, plan 10 task 2): the About page says it in full.
 * THE DETAIL, FOR DEVELOPERS
 *   The root layout keeps the footer outside the scrolling pane. The current path is read here
 *   so the Privacy link follows client-side navigation.
 */
import { MoveLink } from "./MoveLink";
import { usePathname } from "next/navigation";
import { PRIVACY } from "@/lib/wording";
import { LockIcon } from "./icons";

/* The footer's two links share one look: quiet words, underlined in the hairline's colour. */
const FOOT_LINK = "rounded-control underline decoration-line underline-offset-4 hover:text-ink hover:decoration-current aria-[current=page]:text-ink aria-[current=page]:decoration-current";

export function AppFooter({signedIn=false}:{signedIn?:boolean}) {
  const path = usePathname();
  if (path === "/") return null;
  return (
    <footer data-app-footer className="app-footer">
      <span aria-hidden="true"><LockIcon /></span>
      <span className="max-md:hidden">Plots are saved only when you choose.</span>
      {!signedIn && <MoveLink href="/sign-in" className={FOOT_LINK}>Sign in</MoveLink>}
      <MoveLink
        href="/privacy"
        aria-current={path === "/privacy" ? "page" : undefined}
        className={FOOT_LINK}
      >
        {PRIVACY}
      </MoveLink>
    </footer>
  );
}

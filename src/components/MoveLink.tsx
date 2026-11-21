"use client";

/**
 * PURPOSE
 *
 *   Every move from one page to another should move the same way: the page you leave fades out
 *   and the one you arrive at slides in from the side you went. Without this only the sidebar
 *   slid, and every other link, and the browser's Back button, swapped the page in one frame,
 *   which felt like a different app.
 *
 * SUMMARY
 *
 *   - MoveLink: a link that slides to its page, from the right by default and from the left
 *     with `back`. A middle-click or Ctrl-click still opens a new tab.
 *   - Arrivals: tells the slide when the new page is on screen, and makes Back and Forward
 *     slide too. Mounted once, in the root layout.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Adapted from Odyss's src/components/MoveLink.tsx (read on GitHub, 2026-11-21).
 *   onNavigate
 *     Fires only for a navigation the router would make itself, so a modified click still opens
 *     a tab. A link to a dialog's address (sign-in, Settings) navigates without a slide, in
 *     `go`, since the page under the dialog does not move.
 *   Arrivals
 *     Reports each new path from a layout effect, which runs after the commit and before the
 *     browser photographs the new page. Listens to `popstate` in the capture phase, so the
 *     slide starts before the router's own listener swaps the page.
 *
 * → ../lib/transition.ts, ../app/layout.tsx, ../../scripts/motion-browser.mjs
 */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, type ComponentProps } from "react";
import { arrived, go, popped } from "@/lib/transition";

export function MoveLink({
  href,
  back = false,
  ...rest
}: Omit<ComponentProps<typeof Link>, "href" | "onNavigate" | "replace" | "scroll"> & { href: string; back?: boolean }) {
  const router = useRouter();
  return (
    <Link
      href={href}
      {...rest}
      onNavigate={(event) => {
        event.preventDefault();
        go(() => router.push(href), back ? "backward" : "forward", href);
      }}
    />
  );
}

export function Arrivals() {
  const path = usePathname();
  useLayoutEffect(() => {
    arrived(path);
  }, [path]);
  useEffect(() => {
    window.addEventListener("popstate", popped, { capture: true });
    return () => window.removeEventListener("popstate", popped, { capture: true });
  }, []);
  return null;
}

"use client";
/**
 * PURPOSE
 *   End the session from Settings or the rail.
 * SUMMARY
 *   A successful sign-out opens a fresh lookup. A failed request can be retried.
 * THE DETAIL, FOR DEVELOPERS
 *   A full navigation drops the router's cached signed-in pages.
 */
import { type ReactNode, useState } from "react";
import { ERROR, RING } from "./ui";
import { Busy } from "./Waiting";
import { SIGNING_OUT } from "@/lib/wording";

/** `icon` gives its place to the ring while it works; `label={false}` (the narrow sidebar) shows the
 *  ring in the icon's place while it works, since there is no room for words. */
export function SignOutButton({ className, icon, label = true }: { className: string; icon?: ReactNode; label?: boolean }) {
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  async function signOut() {
    setState("busy");
    const response = await fetch("/api/auth/sign-out", {
      method: "POST", headers: { "content-type": "application/json" }, body: "{}",
    }).catch(() => null);
    if (!response?.ok) { setState("failed"); return; }
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- Drop the previous session's page cache.
    window.location.assign("/lookup");
  }
  return <>
    <button type="button" aria-label={state === "busy" ? SIGNING_OUT : "Sign out"} disabled={state === "busy"} onClick={signOut} className={className}>
      {label ? <Busy icon={icon} since={state === "busy"} idle="Sign out" busy={SIGNING_OUT} />
        : state === "busy" ? <span aria-hidden="true" className={`${RING} size-3.5`} /> : icon}
    </button>
    {state === "failed" && <p role="alert" className={`${ERROR} px-2`} data-sign-out-failed>Signing out did not work. Try again in a moment.</p>}
  </>;
}

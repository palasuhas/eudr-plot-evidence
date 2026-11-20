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
import { ERROR } from "./ui";

export function SignOutButton({ className, children }: { className: string; children?: ReactNode }) {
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
    <button type="button" aria-label={state === "busy" ? "Signing out…" : "Sign out"} disabled={state === "busy"} onClick={signOut} className={className}>
      {state === "busy" ? "Signing out…" : children ?? "Sign out"}
    </button>
    {state === "failed" && <p role="alert" className={`${ERROR} px-2`} data-sign-out-failed>Signing out did not work. Try again in a moment.</p>}
  </>;
}

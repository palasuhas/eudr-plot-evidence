"use client";
/**
 * PURPOSE
 *
 *   The form a person signs up or signs in with: an email address and a password. When something
 *   is wrong, it says what in a plain sentence.
 *
 * SUMMARY
 *
 *   - Sends the two fields to Better Auth's own routes under /api/auth/, then opens, signed in,
 *     the page the sign-in page chose (the page the person came from), or the app's first page.
 *   - A refused attempt keeps the email and says why: wrong email or password, an address already
 *     used, a password too short or long, too many attempts, or something else.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   fetch, not auth.api in a server action
 *     Better Auth's rate limits and origin check run only on requests through its route handler
 *     (../lib/auth.ts). No client library is added for two POSTs.
 *   name: ""
 *     Better Auth's user table requires a name; Deforest Lens asks for none, so it stores an empty one.
 *   router.refresh()
 *     Renders the layout again on the server, so it reads the new session cookie and the rail
 *     shows the account.
 *   SENTENCES
 *     Keyed by Better Auth 1.7.19's error codes (BASE_ERROR_CODES) and the 429 status.
 *   An address already used
 *     Sign-up says so, which tells anyone typing an address whether it has an account. Without
 *     email, Deforest Lens cannot answer "check your inbox" instead; the rate limits slow anyone trying many.
 *
 * → ../app/sign-in/page.tsx, ../app/sign-up/page.tsx
 * → ../../scripts/sign-in-check.mjs
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ERROR, FIELD, FILLED, LABEL } from "./ui";
import { AUTHENTICATED } from "./useSignInAction";
import { SignInIcon } from "./icons";
import { Busy } from "./Waiting";
import { CREATING_ACCOUNT, SIGNING_IN } from "@/lib/wording";

/* Also read by ChangePassword.tsx, so a password error reads the same everywhere. */
export const SENTENCES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "That email address and password do not match an account.",
  USER_ALREADY_EXISTS: "An account already uses that email address. Sign in instead.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "An account already uses that email address. Sign in instead.",
  PASSWORD_TOO_SHORT: "The password needs at least 8 characters.",
  PASSWORD_TOO_LONG: "The password can have at most 128 characters.",
  INVALID_EMAIL: "That does not look like an email address.",
  TOO_MANY: "Too many attempts from here. Wait a minute, then try again.",
};
const OTHERWISE = "That did not work. Try again in a moment.";

/* The request, outside the component: the React Compiler cannot yet compile a choice inside a try
 * block, and outside it the form is compiled too (owner, 2026-12-13, plan 13 Q3). Null when the
 * server accepted it, otherwise the sentence to show. */
async function sendAccount(mode: "sign-in" | "sign-up", body: Record<string, string>): Promise<string | null> {
  try {
    const response = await fetch(`/api/auth/${mode}/email`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (response.ok) return null;
    const answer = await response.json().catch(() => ({}));
    return response.status === 429 ? SENTENCES.TOO_MANY : (SENTENCES[answer.code] ?? OTHERWISE);
  } catch {
    return OTHERWISE;
  }
}

/* Where a person goes once signed in. Outside the component for the same reason as sendAccount;
 * the form still catches a throw from it, as it did when this sat inside its try (review P13-R1). */
function goOn(element: HTMLFormElement, intercepted: boolean, then: string, router: ReturnType<typeof useRouter>) {
  if (!element.isConnected || !element.closest("dialog:modal")) {
    router.refresh();
  } else if (intercepted) {
    window.dispatchEvent(new Event(AUTHENTICATED));
    // Refresh the restored workspace after Back activates its history entry.
    window.addEventListener("popstate", () => router.refresh(), { once: true });
    router.back();
  } else {
    router.replace(then);
    router.refresh();
  }
}

/* then: a path ../lib/sign-in-path.ts's ownPath already checked on the server (review PR12-N2). */
export function AccountForm({ mode, then = "/lookup", intercepted }: { mode: "sign-in" | "sign-up"; then?: string; intercepted: boolean }) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    const body = { email: String(form.get("email")), password: String(form.get("password")), ...(mode === "sign-up" ? { name: "" } : {}) };
    setBusy(true);
    setError(null);
    const failure = await sendAccount(mode, body);
    if (failure === null) {
      try {
        goOn(element, intercepted, then, router);
        return;
      } catch {}
    }
    setError(failure ?? OTHERWISE);
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="mt-2 flex flex-col gap-3" data-account-form={mode}>
      <label className={LABEL}>
        Email address
        <input name="email" type="email" autoComplete="email" spellCheck={false} required className={FIELD} />
      </label>
      <label className={LABEL}>
        Password
        <input
          name="password"
          type="password"
          autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
          minLength={mode === "sign-up" ? 8 : undefined}
          required
          className={FIELD}
        />
      </label>
      <button type="submit" disabled={busy} className={`${FILLED} self-start`}>
        <Busy icon={mode === "sign-in" && <SignInIcon />} since={busy} idle={mode === "sign-up" ? "Create account" : "Sign in"} busy={mode === "sign-up" ? CREATING_ACCOUNT : SIGNING_IN} />
      </button>
      {error && (
        <p role="alert" className={ERROR}>
          {error}
        </p>
      )}
    </form>
  );
}

"use client";
/**
 * PURPOSE
 *   Let a signed-in person choose a new password while they know the current one.
 * SUMMARY
 *   - Ask for the current and new passwords only when the form is open.
 *   - Confirm a successful change or explain why it failed.
 * THE DETAIL, FOR DEVELOPERS
 *   Better Auth verifies the current password and updates the signed-in account.
 *   revokeOtherSessions signs every other device out, so a stolen session ends with the
 *   old password (owner, 2026-11-20, review PR26-1). Error codes reuse AccountForm's
 *   SENTENCES, plus the wrong-current-password case only this form has (PR26-4).
 */
import { useState, type FormEvent } from "react";
import { SENTENCES } from "./AccountForm";
import { ERROR, FIELD, FILLED, GREY_SM, LABEL } from "./ui";
import { Busy } from "./Waiting";
import { SAVING } from "@/lib/wording";
import styles from "./Settings.module.css";

const WRONG_CURRENT = "Your current password did not match.";
const OTHERWISE = "Could not change your password. Try again.";

/* The request, outside the component: the React Compiler cannot yet compile a try block with a
 * finally clause, and outside it the form is compiled too (owner, 2026-12-13, plan 13 Q3). Null
 * when the password changed, otherwise the sentence to show. */
async function sendChange(fields: FormData): Promise<string | null> {
  try {
    const response = await fetch("/api/auth/change-password", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ currentPassword: fields.get("current"), newPassword: fields.get("next"), revokeOtherSessions: true }),
    });
    if (response.ok) return null;
    const answer = await response.json().catch(() => null);
    return response.status === 429 ? SENTENCES.TOO_MANY
      : answer?.code === "INVALID_PASSWORD" ? WRONG_CURRENT
      : (SENTENCES[answer?.code] ?? OTHERWISE);
  } catch {
    return "Could not reach Deforest Lens. Try again.";
  }
}

export function ChangePassword() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    const failure = await sendChange(fields);
    setBusy(false);
    if (failure !== null) return setError(failure);
    setSaved(true);
    setOpen(false);
  }

  return <div className="flex flex-col gap-3 text-13">
    <div className={styles.row}>
      <p>Password</p>
      <button type="button" aria-expanded={open} aria-controls="change-password" disabled={busy} className={`${GREY_SM} ${styles.action}`}
        onClick={() => { setOpen(!open); setSaved(false); setError(""); }}>
        {open ? "Cancel" : "Change password"}
      </button>
    </div>
    <div id="change-password" hidden={!open}>
      {open && <form onSubmit={submit} className={`grid gap-3 ${styles.password}`}>
        <label className={LABEL}>Current password<input className={FIELD} name="current" type="password" autoComplete="current-password" required /></label>
        <label className={LABEL}>New password<input className={FIELD} name="next" type="password" autoComplete="new-password" minLength={8} maxLength={128} required /></label>
        <p className="text-12 text-muted">Use at least 8 characters.</p>
        <button type="submit" disabled={busy} className={`${FILLED} ${styles.action} justify-self-end`}><Busy since={busy} idle="Save password" busy={SAVING} /></button>
        {error && <p role="alert" className={ERROR}>{error}</p>}
      </form>}
    </div>
    {saved && <p role="status" className="text-12 text-body">Password changed. Your other devices are signed out.</p>}
  </div>;
}

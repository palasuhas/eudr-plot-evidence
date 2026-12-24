"use client";
/**
 * PURPOSE
 *
 *   The "Delete my account and data" button. It erases the person's account and everything saved
 *   under it, only after they type their password and confirm, and then leaves them signed out on
 *   the first page.
 *
 * SUMMARY
 *
 *   - Says what will be erased, asks for the password, then asks once more before deleting.
 *   - A wrong password deletes nothing and says so.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Posts to Better Auth's /api/auth/delete-user (../lib/auth.ts says why), always with the
 *   password. INVALID_PASSWORD is Better Auth 1.7.19's error code for a wrong one.
 *
 * → ../app/account/page.tsx, ../lib/auth.ts
 * → ../../scripts/delete-account-check.mjs
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useConfirm } from "./Confirm";
import { ERROR, FIELD, GREY, LABEL } from "./ui";
import { DeleteIcon } from "./icons";
import { Busy } from "./Waiting";
import {
  CONFIRM_DELETE_ACCOUNT,
  DELETE_ACCOUNT,
  DELETE_ACCOUNT_FAILED,
  DELETE_ACCOUNT_PASSWORD,
  DELETE_ACCOUNT_WHAT,
  DELETING,
  WRONG_PASSWORD,
} from "@/lib/wording";

export function DeleteAccount() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dialog, confirm] = useConfirm();

  async function remove(form: FormData) {
    if (!(await confirm(CONFIRM_DELETE_ACCOUNT, DELETE_ACCOUNT))) return;
    setBusy(true);
    setError(null);
    const response = await fetch("/api/auth/delete-user", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password: String(form.get("password") ?? "") }),
    }).catch(() => null);
    if (response?.ok) {
      router.push("/lookup");
      router.refresh();
      return;
    }
    const body = await response?.json().catch(() => null);
    setBusy(false);
    setError(body?.code === "INVALID_PASSWORD" ? WRONG_PASSWORD : DELETE_ACCOUNT_FAILED);
  }

  return (
    <>
      <form action={remove} data-delete-account className="flex max-w-sm flex-col gap-3">
        <p className="text-body">{DELETE_ACCOUNT_WHAT}</p>
        <label className={LABEL}>
          {DELETE_ACCOUNT_PASSWORD}
          <input name="password" type="password" autoComplete="current-password" required className={FIELD} />
        </label>
        <button type="submit" disabled={busy} className={`${GREY} self-start`}>
          <Busy icon={<DeleteIcon />} since={busy} idle={DELETE_ACCOUNT} busy={DELETING} />
        </button>
        {error && <p role="alert" className={ERROR}>{error}</p>}
      </form>
      {dialog}
    </>
  );
}

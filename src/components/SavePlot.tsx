"use client";
/**
 * PURPOSE
 *
 *   Under a plot's result, lets a signed-in person keep the plot with a name, so they can open it
 *   again later and see whether anything has changed. Anyone signed out is told to sign in instead.
 *   Nothing is saved until the person presses the button.
 *
 * SUMMARY
 *
 *   - Signed in: a name field, filled with the file's plot name if it had one, and "Save this plot".
 *   - Saving looks the plot up once more on the server and keeps that result; the page then shows
 *     the result that was kept, with a link to it under My plots.
 *   - Signed out: "Sign in to save this plot, look it up again later, or have it summed up in words."
 *   - The sign-in line, the saved line and the note under the name box are centred under the
 *     result (owner, 2026-11-23).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The request is the lookup's own body plus `save: { name }`, sent to /api/lookup (lib/plots.ts
 *   says why). onSaved hands the kept answer back to PlotLookup, which shows it in place of the
 *   first one, so the screen and the saved copy are the same.
 *
 * → ../lib/plots.ts, ./PlotLookup.tsx, ./Account.tsx
 */
import { MoveLink } from "./MoveLink";
import { useEffect, useRef, useState } from "react";
import { useAccount } from "./Account";
import { ERROR, FIELD, LABEL, LINK, OUTLINE } from "./ui";
import { send } from "@/lib/send";
import type { SavedAnswer } from "@/lib/saved";
import { PLOT_NAME, PLOT_NAME_LIMIT, SAVE_NOTE, SAVE_PLOT, SAVING, SIGN_IN_TO_SAVE, MY_PLOTS, savedAs } from "@/lib/wording";
import { Busy } from "./Waiting";

export function SavePlot({ place, name, onSaved }: { place: Record<string, unknown>; name: string | null; onSaved: (answer: SavedAnswer) => void }) {
  const account = useAccount();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<SavedAnswer["saved"] | null>(null);
  /* The form goes once the plot is saved, so focus moves to the line that replaces it (task 20, W20-2). */
  const savedLine = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (saved) savedLine.current?.focus();
  }, [saved]);

  if (!account) {
    return (
      <p data-save-plot="signed-out" className="text-center text-13 text-body print:hidden">
        <MoveLink href="/sign-in" className={LINK}>Sign in</MoveLink> {SIGN_IN_TO_SAVE}
      </p>
    );
  }
  if (saved) {
    return (
      <p data-save-plot="saved" role="status" ref={savedLine} tabIndex={-1} className="text-center text-13 text-body print:hidden">
        {savedAs(saved.name)}{" "}
        <MoveLink href={`/plots/${saved.plotId}`} className={LINK}>{MY_PLOTS}</MoveLink>
      </p>
    );
  }

  async function save(form: FormData) {
    setBusy(true);
    setError(null);
    const sent = await send<SavedAnswer>("/api/lookup", { ...place, save: { name: String(form.get("plot-name") ?? "") } });
    setBusy(false);
    if ("error" in sent) return setError(sent.error);
    setSaved(sent.answer.saved);
    onSaved(sent.answer);
  }

  return (
    <form action={save} data-save-plot="form" className="flex flex-col gap-2 print:hidden">
      <div className="flex flex-wrap items-end gap-3">
        <label className={`${LABEL} min-w-48 flex-1`}>
          {PLOT_NAME}
          <input name="plot-name" required maxLength={PLOT_NAME_LIMIT} defaultValue={name ?? ""} autoComplete="off" className={FIELD} />
        </label>
        <button type="submit" disabled={busy} className={OUTLINE}>
          <Busy since={busy} idle={SAVE_PLOT} busy={SAVING} />
        </button>
      </div>
      <p className="text-center text-12 text-muted">{SAVE_NOTE}</p>
      {error && <p role="alert" className={ERROR}>{error}</p>}
    </form>
  );
}

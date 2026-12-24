"use client";
/**
 * PURPOSE
 *
 *   Lets a person keep the plot on screen under a name, so they can open it again later from My
 *   plots and see whether anything has changed. A small Save icon under the result opens a window
 *   asking for the name; nothing is saved until they press Save in it.
 *
 * SUMMARY
 *
 *   - Signed out, the icon asks them to sign in first, and the naming window opens once they have.
 *   - The window says that saving looks the plot up once more and clears any summary or chat about
 *     this result (owner, review of PR #50, L10).
 *   - If saving fails, the window stays open with the reason and the name kept.
 *   - Once saved, the icon becomes "Saved as …" with a link to the plot under My plots.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The request is the lookup's own body plus `save: { name }`, sent to /api/lookup (../lib/plots.ts
 *   says why). onSaved hands the kept answer back to PlotLookup, which shows it in place of the first.
 *   PlotLookup owns this component and only portals the icon into the result's action row, so a
 *   resize that turns the pane into the phone's sheet does not lose a save in flight.
 *   The window is a native dialog: Escape and Cancel close it, except while a save is in flight.
 *   Aborting a request on unmount stops this page from showing its answer; it cannot undo a save
 *   the server already finished. The naming layout follows Odyss's NameProject (35f4695c).
 *
 * → ../lib/plots.ts, ./PlotLookup.tsx, ./useSignInAction.ts
 */
import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { MoveLink } from "./MoveLink";
import { useSignInAction } from "./useSignInAction";
import { Busy } from "./Waiting";
import { GlyphButton, SaveIcon } from "./icons";
import { ERROR, FIELD, FILLED, GREY, LABEL, LINK, OUTLINE, OUTLINE_ICON } from "./ui";
import { send } from "@/lib/send";
import type { SavedAnswer } from "@/lib/saved";
import { CANCEL, MY_PLOTS, PLOT_NAME, PLOT_NAME_LIMIT, SAVE, SAVE_NOTE, SAVE_PLOT, SAVING, savedAs } from "@/lib/wording";

export function SavePlot({ place, name, onSaved, host, glyph }: {
  place: Record<string, unknown>;
  name: string | null;
  onSaved: (answer: SavedAnswer) => void;
  host: HTMLElement | null;
  /** The icon alone, for a phone's sheet; the words beside it in the heading over a result. */
  glyph: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<SavedAnswer["saved"] | null>(null);
  const [draft, setDraft] = useState(name ?? "");
  const dialog = useRef<HTMLDialogElement>(null);
  const request = useRef<AbortController | null>(null);
  const focusSaved = useRef(false);
  const alive = useRef(false);
  const trigger = useRef<HTMLElement | null>(null);
  const signIn = useSignInAction();

  useEffect(() => {
    alive.current = true;
    const modal = dialog.current;
    return () => {
      alive.current = false;
      request.current?.abort();
      request.current = null;
      modal?.close();
    };
  }, []);
  /* The icon goes once the plot is saved, so focus moves to the link that replaces it. */
  useEffect(() => {
    const link = host?.querySelector<HTMLElement>("a");
    if (saved && focusSaved.current && link) {
      focusSaved.current = false;
      link.focus();
    }
  }, [saved, host]);

  function open(button: HTMLButtonElement) {
    trigger.current = button;
    signIn(() => {
      if (alive.current && !saved) {
        setError(null);
        dialog.current?.showModal();
      }
    });
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (request.current || !draft.trim()) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError(null);
    const reply = await send<SavedAnswer>("/api/lookup", { ...place, save: { name: draft.trim() } }, controller.signal);
    if (controller.signal.aborted || !alive.current) return;
    request.current = null;
    setBusy(false);
    if ("error" in reply) return setError(reply.error);
    focusSaved.current = true;
    setSaved(reply.answer.saved);
    dialog.current?.close();
    onSaved(reply.answer);
  }

  const action = saved ? (
    /* A long name is cut short on screen, whole in its tooltip and when read aloud, so the title and
     * New lookup beside it keep their room (PR88-R2). */
    <p data-save-plot="saved" role="status" className="flex max-w-36 items-center gap-1 text-13 text-muted md:max-w-48 lg:max-w-72">
      <span className="min-w-0 truncate" title={savedAs(saved.name)}>{savedAs(saved.name)}</span>{" "}<MoveLink href={`/plots/${saved.plotId}`} className={`${LINK} flex-none`}>{MY_PLOTS}</MoveLink>
    </p>
  ) : !glyph ? (
    <button type="button" data-save-plot="open" onClick={(event) => open(event.currentTarget)} className={OUTLINE}><SaveIcon /> {SAVE_PLOT}</button>
  ) : (
    <GlyphButton name={SAVE_PLOT} icon={<SaveIcon />} look={OUTLINE_ICON} data-save-plot="open" onClick={(event) => open(event.currentTarget)} />
  );

  return (
    <>
      {host && createPortal(action, host)}
      <dialog
        ref={dialog}
        closedby={busy ? "none" : "closerequest"}
        data-save-dialog
        aria-label={SAVE_PLOT}
        onCancel={(event) => {
          event.stopPropagation();
          if (request.current) event.preventDefault();
        }}
        onClose={(event) => {
          event.stopPropagation();
          /* ./Workspace.tsx Sheet closes and reopens dialogs to stack them; that is not a close. */
          if (dialog.current?.open) return;
          if (trigger.current?.isConnected) trigger.current.focus();
          else host?.querySelector<HTMLElement>("button,a")?.focus();
        }}
        className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-panel bg-surface p-6 text-ink shadow-float"
      >
        <form onSubmit={save} data-save-plot="form" className="flex flex-col gap-4">
          <h2 className="text-17 font-semibold">{SAVE_PLOT}</h2>
          <label className={LABEL}>
            {PLOT_NAME}
            <input autoFocus name="plot-name" required maxLength={PLOT_NAME_LIMIT} value={draft} onChange={(event) => setDraft(event.target.value)} readOnly={busy} autoComplete="off" className={FIELD} />
          </label>
          <p data-save-note className="text-12 text-muted">{SAVE_NOTE}</p>
          {error && <p role="alert" className={ERROR}>{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" disabled={busy} className={GREY} onClick={() => dialog.current?.close()}>{CANCEL}</button>
            <button type="submit" disabled={busy || !draft.trim()} className={FILLED}><Busy since={busy} idle={SAVE} busy={SAVING} /></button>
          </div>
        </form>
      </dialog>
    </>
  );
}

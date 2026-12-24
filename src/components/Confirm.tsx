"use client";
/**
 * PURPOSE
 *
 *   Before something that cannot be undone, such as deleting an account or a saved plot, the app
 *   asks first, in a dialog where Cancel comes first and already has the focus. A slip of the Enter
 *   key or a stray click then cancels, and never deletes.
 *
 * SUMMARY
 *
 *   - One question, two buttons: Cancel, then the action named in full ("Delete my account"), in
 *     red words with a red edge, since every question here is about deleting (owner, 2026-12-24).
 *   - Escape and Cancel both answer no.
 *   - The browser's own dialog element, so focus is held inside it and returned afterwards.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   useConfirm
 *     Returns the dialog to draw and an `ask(question, action)` that resolves true only when the
 *     action's button closed it. The form's `method="dialog"` sets returnValue from the button
 *     pressed; it is cleared before each ask, so Escape reads as no. It replaces window.confirm,
 *     whose button order and focus are the browser's, not ours (plan 5, task 6).
 *   Every question is answered
 *     The answer goes out on the dialog's close event, which the browser fires a moment after the
 *     dialog shuts. Asked again before then, ask first settles the last question with its own
 *     answer. Left unanswered, DeleteAccount's form action never ended, and React held every later
 *     page change behind it: the deletion that stayed busy at /account (L11).
 *
 * → ./DeleteAccount.tsx, ./SavedPlot.tsx
 * → ../../scripts/saved-plots-browser.mjs, ../../scripts/account-browser.mjs
 */
import { useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { DeleteIcon } from "./icons";
import { GREY, OUTLINE_DELETE } from "./ui";
import { CANCEL } from "@/lib/wording";

export function useConfirm(): [ReactNode, (question: string, action: string) => Promise<boolean>] {
  const dialog = useRef<HTMLDialogElement>(null);
  const answer = useRef<(yes: boolean) => void>(() => {});
  const [asked, setAsked] = useState({ question: "", action: "" });
  /* Answers the question now waiting with the button that closed the dialog; Escape leaves "". */
  const settle = () => answer.current(dialog.current?.returnValue === "yes");

  function ask(question: string, action: string) {
    /* Drawn now, before the dialog opens: inside a form action React would hold this update back
     * until the action ends, and the action is waiting on this answer (T10R-1). */
    flushSync(() => setAsked({ question, action }));
    /* The last question's close event may not have arrived yet; it would then reach this question
     * and be ignored. Settle the last one now with the answer it was closed with, or its form
     * action never ends and React holds every later page change behind it (L11). A promise
     * already settled ignores this. */
    settle();
    return new Promise<boolean>((resolve) => {
      answer.current = resolve;
      if (dialog.current) {
        dialog.current.returnValue = "";
        dialog.current.showModal();
      }
    });
  }

  const drawn = (
    <dialog
      ref={dialog}
      aria-label={asked.action}
      data-confirm
      /* The close event comes a moment after the dialog shuts: one that arrives after the dialog
       * was opened again belongs to the last question, not this one, and is ignored. */
      onClose={() => !dialog.current?.open && settle()}
      className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-panel bg-surface p-6 text-ink shadow-float"
    >
      <form method="dialog" className="flex flex-col gap-4">
        <p className="text-body">{asked.question}</p>
        <div className="flex flex-wrap gap-3">
          <button value="no" autoFocus className={GREY} data-confirm-cancel>
            {CANCEL}
          </button>
          <button value="yes" className={OUTLINE_DELETE} data-confirm-yes>
            <DeleteIcon />{asked.action}
          </button>
        </div>
      </form>
    </dialog>
  );
  return [drawn, ask];
}

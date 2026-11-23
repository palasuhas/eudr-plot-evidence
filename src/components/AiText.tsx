"use client";
/**
 * PURPOSE
 *
 *   One button that asks Deforest Lens's AI to put something code already found into plain words, and the
 *   place its answer appears, always labelled AI-generated with the name of the model that wrote
 *   it. Beside the button, a small menu lets the person pick which AI model answers, except on a
 *   plot's result, where the default model answers (owner, 2026-11-23). Signed out,
 *   the button says it needs an account instead. If the AI fails, only this line says so; the rest
 *   of the card stays as it was.
 *
 * SUMMARY
 *
 *   - Used by "Explain in plain words" (s11, task 16), "Find the location columns" (s12, task 17,
 *     which hands its answer back through onAnswer to fill the choices) and "Sum up in words"
 *     (s13, task 18). The plot chat keeps its own Explain button and borrows ModelOptions.
 *   - The menu lists the models in lib/ai-models.ts, with the default picked; the pick is not
 *     remembered between visits (plan 8, P8D-6).
 *   - The answer sits under code's own lines, never in place of them.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Posts { job, input, model } to /api/ai through lib/send.ts, so a refusal reads as the server's
 *   own sentence. The input is built by the caller from what code found; lib/ai.ts checks it, and
 *   the model, again.
 *   The label
 *     Taken from the server's reply, not from the menu, so it names the model that really answered
 *     (plan 8, task 4).
 *   The menu
 *     A native select, so it works by keyboard and screen reader as every other select does. It
 *     goes with the button once an answer is in, and never prints.
 *
 * → ../lib/ai.ts, ../lib/ai-models.ts, ../app/api/ai/route.ts, ./Account.tsx
 */
import { MoveLink } from "./MoveLink";
import { useEffect, useId, useRef, useState } from "react";
import { useAccount } from "./Account";
import { ERROR, FIELD, GREY_SM, LINK } from "./ui";
import { MODELS } from "@/lib/ai-models";
import { send } from "@/lib/send";
import { AI_ASKING, AI_MODEL_PICK, AI_NEEDS_ACCOUNT, aiModelOption } from "@/lib/wording";
import { Busy } from "./Waiting";

/* The model menu's options, shared with the plot chat's own menu so the two list models alike
 * (review R33-S2). */
export function ModelOptions() {
  return MODELS.map((m) => (
    <option key={m.id} value={m.id}>
      {aiModelOption(m.name, m.maker)}
    </option>
  ));
}

export function AiText<Answer>({ job, input, label, onAnswer, filled, menu = true }: {
  job: string;
  input: unknown;
  label: string;
  /* For a job whose answer fills something in, rather than being read: shown as `filled`. */
  onAnswer?: (answer: Answer) => void;
  filled?: string;
  /* False on a plot's result: no model menu, the default model answers (owner, 2026-11-23). */
  menu?: boolean;
}) {
  const account = useAccount();
  const menuId = useId();
  const [model, setModel] = useState<string>(MODELS[0].id);
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState<string | null>(null);
  const [byline, setByline] = useState("");
  const [error, setError] = useState<string | null>(null);
  /* The button goes once the answer is in, so focus moves to the answer rather than being lost
   * (task 20, W20-2). */
  const shown = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (text !== null) shown.current?.focus();
  }, [text]);

  if (!account) {
    return (
      <p data-ai={job} data-ai-state="signed-out" className="text-13 text-muted print:hidden">
        {label}: {AI_NEEDS_ACCOUNT} <MoveLink href="/sign-in" className={LINK}>Sign in</MoveLink>
      </p>
    );
  }

  async function askAi() {
    setBusy(true);
    setError(null);
    const sent = await send<Answer & { text?: string; label: string }>("/api/ai", { job, input, model });
    setBusy(false);
    if ("error" in sent) return setError(sent.error);
    if (onAnswer) onAnswer(sent.answer);
    setByline(sent.answer.label);
    setText(onAnswer ? (filled ?? "") : (sent.answer.text ?? ""));
  }

  return (
    <div data-ai={job} className="flex flex-col gap-2">
      {text === null && (
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <button type="button" disabled={busy} onClick={askAi} className={GREY_SM}>
            <Busy since={busy} idle={label} busy={AI_ASKING} />
          </button>
          {/* The label and its menu wrap as one, so a phone never leaves the label behind. FIELD
            * fills its box; the inner span gives the box a width the longest name fits in. */}
          {menu && <span className="flex items-center gap-2">
          <label htmlFor={menuId} className="text-12 text-muted">{AI_MODEL_PICK}</label>
          <span className="w-52">
            <select
              id={menuId}
              name={`ai-model-${job}`}
              value={model}
              disabled={busy}
              onChange={(e) => setModel(e.target.value)}
              className={FIELD}
            >
              <ModelOptions />
            </select>
          </span>
          </span>}
        </div>
      )}
      {text !== null && (
        <div data-ai-text ref={shown} tabIndex={-1} className="flex flex-col gap-1 rounded-control border border-line p-3">
          <p data-ai-label className="text-12 font-medium text-muted">{byline}</p>
          <p className="text-13 text-body">{text}</p>
        </div>
      )}
      {error && <p role="alert" className={ERROR}>{error}</p>}
    </div>
  );
}

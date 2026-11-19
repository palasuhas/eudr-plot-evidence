"use client";
/**
 * PURPOSE
 *
 *   One button that asks Deforest Lens's AI to put something code already found into plain words, and the
 *   place its answer appears, always labelled AI-generated. Signed out, the button says it needs an
 *   account instead. If the AI fails, only this line says so; the rest of the card stays as it was.
 *
 * SUMMARY
 *
 *   - Used by "Explain in plain words" (s11, task 16), "Find the location columns" (s12, task 17,
 *     which hands its answer back through onAnswer to fill the choices) and "Sum up in words"
 *     (s13, task 18).
 *   - The answer sits under code's own lines, never in place of them.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Posts { job, input } to /api/ai through lib/send.ts, so a refusal reads as the server's own
 *   sentence. The input is built by the caller from what code found; lib/ai.ts checks it again.
 *
 * → ../lib/ai.ts, ../app/api/ai/route.ts, ./Account.tsx
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAccount } from "./Account";
import { ERROR, GREY_SM, LINK } from "./ui";
import { send } from "@/lib/send";
import { AI_ASKING, AI_LABEL, AI_NEEDS_ACCOUNT } from "@/lib/wording";

export function AiText<Answer>({ job, input, label, onAnswer, filled }: {
  job: string;
  input: unknown;
  label: string;
  /* For a job whose answer fills something in, rather than being read: shown as `filled`. */
  onAnswer?: (answer: Answer) => void;
  filled?: string;
}) {
  const account = useAccount();
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState<string | null>(null);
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
        {label}: {AI_NEEDS_ACCOUNT} <Link href="/sign-in" className={LINK}>Sign in</Link>
      </p>
    );
  }

  async function askAi() {
    setBusy(true);
    setError(null);
    const sent = await send<Answer & { text?: string }>("/api/ai", { job, input });
    setBusy(false);
    if ("error" in sent) return setError(sent.error);
    if (onAnswer) onAnswer(sent.answer);
    setText(onAnswer ? (filled ?? "") : (sent.answer.text ?? ""));
  }

  return (
    <div data-ai={job} className="flex flex-col gap-2">
      {text === null && (
        <button type="button" disabled={busy} onClick={askAi} className={`${GREY_SM} self-start print:hidden`}>
          {busy ? AI_ASKING : label}
        </button>
      )}
      {text !== null && (
        <div data-ai-text ref={shown} tabIndex={-1} className="flex flex-col gap-1 rounded-control border border-line p-3">
          <p className="text-12 font-medium text-muted">{AI_LABEL}</p>
          <p className="text-13 text-body">{text}</p>
        </div>
      )}
      {error && <p role="alert" className={ERROR}>{error}</p>}
    </div>
  );
}

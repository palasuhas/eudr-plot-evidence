"use client";
/**
 * PURPOSE
 *
 *   A small conversation beside the open plot's result. A person types a question such as "how much
 *   loss in 2022?" and gets an answer built from the figures already on screen, each with a link to
 *   its map. A signed-in person can press Explain under a reply to have the AI say what that kind of
 *   evidence means, in words with no numbers.
 *
 * SUMMARY
 *
 *   - Every reply comes from ../lib/plot-chat.ts, in this browser. Typing a question sends nothing.
 *   - The AI is asked only when Explain is pressed, so the daily AI allowance is never spent without
 *     the person choosing to (review R33-W2). Its text carries the AI-generated label and model name.
 *   - The conversation lasts while this plot is open. Switching between the sidebar and wide-map
 *     layouts moves it, without losing it.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   explain(index)
 *     Posts { job: 'plot-chat', input: notes, model } to /api/ai through ../lib/send.ts. Only the
 *     reply's fixed note keys go; ../lib/ai.ts checks them, the sign-in and the daily count again.
 *     One request at a time; leaving the plot aborts it.
 *   mobileHost
 *     On a phone the chat is portalled under the result sheet; on desktop it sits under the map.
 *
 * → ../lib/plot-chat.ts, ../lib/ai.ts, ./AiText.tsx
 * → ../../scripts/plot-chat.test.mjs, ../../scripts/lookup-views-browser.mjs
 */

import { MoveLink } from "./MoveLink";
import { createPortal } from "react-dom";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { MODELS } from "@/lib/ai-models";
import type { PlotAnswer } from "@/lib/lookup";
import { answerPlotQuestion, type PlotReply } from "@/lib/plot-chat";
import { signInHref } from "@/lib/sign-in-path";
import { send } from "@/lib/send";
import { AI_ASKING, CHAT_EXPLAIN, SOURCE_NAMES } from "@/lib/wording";
import { useAccount } from "./Account";
import { ModelOptions } from "./AiText";
import { useNarrow } from "./Workspace";
import { ERROR, LINK } from "./ui";
import { Busy } from "./Waiting";
import styles from "./PlotChat.module.css";

type Explanation = { label: string; text: string };
type Turn = { question: string; evidence: PlotReply; explanation?: Explanation; error?: string; pending: boolean };

/** Kept for the open plot only. Layout changes move the conversation without submitting a new request. */
export function PlotChat({ answer, mobileHost }: { answer: PlotAnswer; mobileHost: HTMLElement | null }) {
  const account = useAccount();
  const narrow = useNarrow();
  const heading = useId();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [model, setModel] = useState<string>(MODELS[0].id);
  const request = useRef<AbortController | null>(null);
  const log = useRef<HTMLOListElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => () => { request.current?.abort(); }, []);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [turns]);

  function ask(question: string) {
    const text = question.trim();
    if (!text) return;
    const previous = turns.findLast(turn => turn.evidence.focus)?.evidence.focus;
    setTurns(history => [...history, { question: text, evidence: answerPlotQuestion(text, answer, previous), pending: false }]);
    setDraft("");
    input.current?.focus();
  }

  async function explain(index: number) {
    const turn = turns[index];
    if (!turn || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setTurns(history => history.map((entry, i) => i === index ? { ...entry, pending: true, error: undefined } : entry));
    const result = await send<Explanation>("/api/ai", { job: "plot-chat", input: turn.evidence.notes, model }, controller.signal);
    if (controller.signal.aborted) return;
    request.current = null;
    setTurns(history => history.map((entry, i) => i === index
      ? { ...entry, pending: false, ...("error" in result ? { error: result.error } : { explanation: result.answer }) } : entry));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(draft);
  }
  const busy = turns.some(turn => turn.pending);
  const chat = (
    <section data-plot-chat="" aria-labelledby={heading} className={styles.chat}>
      <div className={styles.header}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65"><path d="M20.5 11.4a8.7 8.7 0 0 1-8.8 8.5c-1.5 0-3-.4-4.2-1l-4.3 1.2 1.2-4.2a8.3 8.3 0 0 1-1.2-4.5 8.7 8.7 0 0 1 17.3 0Z" /></svg>
        <h2 id={heading}>Ask about this plot</h2>
        {answer.plot.name && <span className={styles.plotName} title={answer.plot.name}>{answer.plot.name}</span>}
        {account && <select className={styles.model} aria-label="Plot chat AI model" value={model} disabled={busy} onChange={event => setModel(event.target.value)}>
          <ModelOptions />
        </select>}
      </div>
      {turns.length === 0
        ? <div className={styles.empty}>
            <p>Ask about the forest baseline, a year of tree-cover loss, or the source behind a reading.</p>
            <button type="button" onClick={() => ask("What do the maps show?")}>What do the maps show?</button>
          </div>
        : <ol ref={log} className={styles.history} aria-label="Plot conversation" aria-live="polite" aria-relevant="additions text" tabIndex={0}>
            {turns.map((turn, index) => (
              <li key={index} className={styles.turn}>
                <p className={styles.question}><span className="sr-only">You asked: </span>{turn.question}</p>
                <div className={styles.reply}>
                  {turn.evidence.lines.map(line => <p key={line}>{line}</p>)}
                  {turn.evidence.sources.length > 0 && <div className={styles.sources}>
                    {turn.evidence.sources.map(kind => <a key={kind} className={LINK}
                      href={(kind === "gfc" ? answer.gfc2020 : answer.hansen).source.link} target="_blank" rel="noreferrer">{SOURCE_NAMES[kind]}</a>)}
                  </div>}
                  {account && turn.evidence.notes.length > 0 && !turn.explanation && (
                    <button type="button" data-plot-chat-explain className={styles.explain} disabled={busy} onClick={() => void explain(index)}>
                      <Busy since={turn.pending} idle={CHAT_EXPLAIN} busy={AI_ASKING} />
                    </button>
                  )}
                  {turn.error && <p role="alert" className={ERROR}>{turn.error}</p>}
                  {turn.explanation && <div className={styles.explanation}>
                    <p className={styles.byline}>{turn.explanation.label}</p><p>{turn.explanation.text}</p>
                  </div>}
                </div>
              </li>
            ))}
          </ol>}
      <form className={styles.form} onSubmit={submit}>
        {!account && <p className={styles.guest}><MoveLink href={signInHref("/lookup")} className={LINK}>Sign in</MoveLink> for AI explanations.</p>}
        <div className={styles.composer}>
          <input ref={input} aria-label="Question about this plot" maxLength={600} autoComplete="off" value={draft}
            placeholder={turns.length ? "Ask a follow-up…" : "Ask a question about this plot…"} onChange={event => setDraft(event.target.value)} />
          <button type="submit" aria-label="Send plot question" disabled={!draft.trim()}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 19V5m-7 7 7-7 7 7" /></svg>
          </button>
        </div>
      </form>
    </section>
  );
  return narrow ? mobileHost && createPortal(chat, mobileHost) : chat;
}

"use client";
/**
 * PURPOSE
 *
 *   A small conversation about the open plot's result. It waits behind an "Ask about this plot"
 *   button at the foot of the result, and opens under the result in the same pane. A person types
 *   a question such as "how much loss in 2022?" and gets an answer built from the figures already
 *   on screen, each with a link to its map. A signed-in person can press Explain under a reply to
 *   have the AI say what that kind of evidence means, in words with no numbers.
 *
 * SUMMARY
 *
 *   - Closed at first, as one button (owner, plan 10, P10D-2). Opened, it shares the pane with the
 *     result, about 55/45, each scrolling on its own, the typing box always in view (P10D-6); on a
 *     phone the same, inside the result's sheet (P10D-12).
 *   - The open panel is a header with its title and a close button, an empty screen with two "Try
 *     asking" questions, the conversation and the typing box; no history, new chat or usage bar
 *     (P10D-4), the questions as small pills (owner, 2026-11-22).
 *   - Every reply comes from ../lib/plot-chat.ts, in this browser. Typing a question sends nothing.
 *   - The AI is asked only when Explain is pressed, so the daily AI allowance is never spent without
 *     the person choosing to (review R33-W2). Its text carries the AI-generated label and model name.
 *   - The conversation lasts while this plot is open: closing the panel and opening it again keeps
 *     it, and so does shrinking to a phone.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   host
 *     The element ./Workspace.tsx's ResultPane keeps under the result's scrolling part, in the pane
 *     and the phone's sheet alike; the chat is portalled into it. It lives in PlotLookup, outside
 *     the pane, so the conversation outlasts the pane turning into the sheet. The 55/45 split is
 *     ./LookupWorkspace.module.css's.
 *   open
 *     Closed, the component draws only the button but keeps its state, so the conversation
 *     survives. Opening puts the keyboard in the typing box; closing puts it back on the button.
 *   explain(index)
 *     Posts { job: 'plot-chat', input: notes, model } to /api/ai through ../lib/send.ts. Only the
 *     reply's fixed note keys go; ../lib/ai.ts checks them, the sign-in and the daily count again.
 *     One request at a time; leaving the plot aborts it.
 *
 * → ../lib/plot-chat.ts, ../lib/ai.ts, ./AiText.tsx
 * → ../../scripts/plot-chat.test.mjs, ../../scripts/chat-button-browser.mjs
 */

import { MoveLink } from "./MoveLink";
import { createPortal } from "react-dom";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { MODELS } from "@/lib/ai-models";
import type { PlotAnswer } from "@/lib/lookup";
import { answerPlotQuestion, type PlotReply } from "@/lib/plot-chat";
import { signInHref } from "@/lib/sign-in-path";
import { send } from "@/lib/send";
import { AI_ASKING, CHAT_CLOSE, CHAT_EXPLAIN, CHAT_SUGGESTIONS, CHAT_TITLE, CHAT_TRY, SOURCE_NAMES } from "@/lib/wording";
import { useAccount } from "./Account";
import { ModelOptions } from "./AiText";
import { ChatIcon, CloseIcon, GlyphButton } from "./icons";
import { ERROR, FIELD, LINK, OUTLINE } from "./ui";
import { Busy } from "./Waiting";
import styles from "./PlotChat.module.css";

type Explanation = { label: string; text: string };
type Turn = { question: string; evidence: PlotReply; explanation?: Explanation; error?: string; pending: boolean };

/** Kept for the open plot only. Closing it, or shrinking to a phone, keeps the conversation.
 *  `host` holds the button, at the result's foot; `panelHost`, where there is one (a desktop's
 *  result column), holds the opened chat as a card of its own, and the phone's sheet holds both. */
export function PlotChat({ answer, host, panelHost }: { answer: PlotAnswer; host: HTMLElement | null; panelHost?: HTMLElement | null }) {
  const account = useAccount();
  const heading = useId();
  const panel = useId();
  const [open, setOpen] = useState(false);
  const [returned, setReturned] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [model, setModel] = useState<string>(MODELS[0].id);
  const request = useRef<AbortController | null>(null);
  const log = useRef<HTMLOListElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  /* The keyboard moves only after a press, never as the result first appears. */
  const pressed = useRef(false);
  useEffect(() => () => { request.current?.abort(); }, []);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [turns, open, host]);
  useEffect(() => {
    /* Once: a return to the page re-runs this, and must not take the keyboard (review PR-4). */
    if (!pressed.current) return;
    pressed.current = false;
    (open ? input : opener).current?.focus();
  }, [open]);
  const toggle = (next: boolean) => {
    pressed.current = true;
    setReturned(!next);
    setOpen(next);
  };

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
    /* Cut off by leaving the page, which Next keeps with its state: the turn is put back as it was,
     * so its Explain can be pressed again on return (review PR-8). */
    if (controller.signal.aborted) {
      request.current = null;
      setTurns(history => history.map((entry, i) => i === index ? { ...entry, pending: false } : entry));
      return;
    }
    request.current = null;
    setTurns(history => history.map((entry, i) => i === index
      ? { ...entry, pending: false, ...("error" in result ? { error: result.error } : { explanation: result.answer }) } : entry));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(draft);
  }
  const busy = turns.some(turn => turn.pending);
  if (!host) return null;
  /* The phone's sheet has no place beside the result, so there the chat opens in its foot. */
  const place = panelHost ?? host;
  if (!open) return createPortal(
    <div data-plot-chat-closed data-returned={returned || undefined} className={styles.foot}>
      <button ref={opener} type="button" data-plot-chat-open aria-expanded="false" aria-controls={panel} onClick={() => toggle(true)} className={OUTLINE}>
        <ChatIcon /> {CHAT_TITLE}
      </button>
    </div>,
    host,
  );
  return createPortal(
    <section id={panel} data-plot-chat="" aria-labelledby={heading} className={styles.chat}>
      <div className={styles.header}>
        <ChatIcon />
        <h2 id={heading}>{CHAT_TITLE}</h2>
        {answer.plot.name && <span className={styles.plotName} title={answer.plot.name}>{answer.plot.name}</span>}
        {account && <select className={`${FIELD} ${styles.model}`} aria-label="Plot chat AI model" value={model} disabled={busy} onChange={event => setModel(event.target.value)}>
          <ModelOptions />
        </select>}
        <span className={styles.close}>
          <GlyphButton name={CHAT_CLOSE} icon={<CloseIcon />} onClick={() => toggle(false)} />
        </span>
      </div>
      {turns.length === 0
        ? <div className={styles.empty}>
            <div className={styles.try}>
              <p>{CHAT_TRY}</p>
              {CHAT_SUGGESTIONS.map(question => <button key={question} type="button" data-chat-suggestion onClick={() => ask(question)}>{question}</button>)}
            </div>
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
    </section>,
    place,
  );
}

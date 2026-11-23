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
 *     asking" questions, the conversation and the typing box; no history or new chat (P10D-4), the
 *     questions as small pills (owner, 2026-11-22). Signed in, a row under the typing box holds
 *     the AI model menu and a ring showing how much of today's AI allowance is used (owner,
 *     2026-11-23, replacing P10D-4's "no usage bar").
 *   - Every reply comes from ../lib/plot-chat.ts, in this browser. Typing a question sends nothing.
 *   - The AI is asked only when Explain is pressed, so the daily AI allowance is never spent without
 *     the person choosing to (review R33-W2). Its text carries the AI-generated label and model name.
 *   - The conversation lasts while this plot is open: closing the panel and opening it again keeps
 *     it, and so does shrinking to a phone.
 *   - On a desktop, beside its close button, Minimise folds it to its header and Expand widens the
 *     result's column, the same as the result's own Expand (owner, 2026-11-23).
 *   - A legal question's reply carries the Hansen label from the result, and the AI's text sits in
 *     a soft box saying the AI can make mistakes (owner, 2026-11-23).
 *   - A reply's maps are small raised numbers in the link colour, 1 always JRC and 2 always Hansen, after its last line, like the result's information
 *     buttons: pointed at, a tooltip names the map and what it shows; pressed, the map's page opens
 *     in a new tab (owner, 2026-11-23, replacing the source pills). On a touch screen a tap opens a
 *     small note naming the map, with the link in it (owner, 2026-11-23).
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
import { AI_ASKING, AI_MISTAKES, CHAT_CLOSE, CHAT_EXPAND, CHAT_EXPLAIN, CHAT_MINIMISE, CHAT_RESTORE, CHAT_SHRINK, CHAT_SOURCE_OPEN, CHAT_SUGGESTIONS, CHAT_TITLE, CHAT_TRY, SOURCE_EXPLANATIONS, SOURCE_NAMES, aiUsage } from "@/lib/wording";
import { useAccount } from "./Account";
import { ModelOptions } from "./AiText";
import { ChatIcon, CloseIcon, ExpandIcon, GlyphButton, MinimiseIcon, RestoreIcon, ShrinkIcon } from "./icons";
import { ResultLabel } from "./ResultLabel";
import { Tooltip } from "./Tooltip";
import { useWorkspace } from "./Workspace";
import { ERROR, FIELD, LINK, OUTLINE } from "./ui";
import { Busy } from "./Waiting";
import styles from "./PlotChat.module.css";

type Explanation = { label: string; text: string };
/* Fixed per map, so a number means the same map in every reply of the conversation. */
const SOURCE_NUMBER = { gfc: 1, hansen: 2 } as const;
type Usage = { used: number; limit: number };
type Turn = { question: string; evidence: PlotReply; explanation?: Explanation; error?: string; pending: boolean };

/** Kept for the open plot only. Closing it, or shrinking to a phone, keeps the conversation.
 *  `host` holds the button, at the result's foot; `panelHost`, where there is one (a desktop's
 *  result column), holds the opened chat as a card of its own, and the phone's sheet holds both. */
export function PlotChat({ answer, host, panelHost }: { answer: PlotAnswer; host: HTMLElement | null; panelHost?: HTMLElement | null }) {
  const account = useAccount();
  const { expanded, setExpanded } = useWorkspace();
  const [folded, setFolded] = useState(false);
  /* Folding is the desktop column's; the phone's sheet has no other card to give the room to, so
   * there the chat is never folded, even one minimised before the window shrank (review RV2). */
  const minimised = folded && !!panelHost;
  const heading = useId();
  const panel = useId();
  const [open, setOpen] = useState(false);
  const [returned, setReturned] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [model, setModel] = useState<string>(MODELS[0].id);
  const [usage, setUsage] = useState<Usage | null>(null);
  const request = useRef<AbortController | null>(null);
  const log = useRef<HTMLOListElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  /* The keyboard moves only after a press, never as the result first appears. */
  const pressed = useRef(false);
  useEffect(() => () => { request.current?.abort(); }, []);
  /* Today's AI count, read when the chat opens and after each Explain. A failed read shows no ring. */
  const readUsage = () => fetch("/api/ai", { cache: "no-store" })
    .then(response => response.ok ? response.json() as Promise<Usage> : null)
    .then(setUsage, () => setUsage(null));
  useEffect(() => {
    if (open && account) void readUsage();
  }, [open, account]);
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
    /* Opened again, the chat arrives whole, not as the header it was folded to (review CR-3). */
    if (next) setFolded(false);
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
    void readUsage();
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
    <section id={panel} data-plot-chat="" data-minimised={minimised || undefined} aria-labelledby={heading} className={styles.chat}>
      <div className={styles.header}>
        <ChatIcon />
        <h2 id={heading}>{CHAT_TITLE}</h2>
        {answer.plot.name && <span className={styles.plotName} title={answer.plot.name}>{answer.plot.name}</span>}
        <span className={styles.close}>
          {/* The phone's sheet has nothing to fold beside and no wider place to go (P10D-12). */}
          {panelHost && <GlyphButton name={minimised ? CHAT_RESTORE : CHAT_MINIMISE} icon={minimised ? <RestoreIcon /> : <MinimiseIcon />}
            aria-pressed={minimised} data-chat-minimise onClick={() => setFolded(!minimised)} />}
          {panelHost && <GlyphButton name={expanded ? CHAT_SHRINK : CHAT_EXPAND} icon={expanded ? <ShrinkIcon /> : <ExpandIcon />}
            aria-pressed={!!expanded} data-chat-expand onClick={() => setExpanded(!expanded)} />}
          <GlyphButton name={CHAT_CLOSE} icon={<CloseIcon />} onClick={() => toggle(false)} />
        </span>
      </div>
      {minimised ? null : turns.length === 0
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
                  {turn.evidence.label && <ResultLabel label={turn.evidence.label} />}
                  {turn.evidence.lines.map((line, i, all) => <p key={line}>{line}{i === all.length - 1 && turn.evidence.sources.map(kind => (
                    <Cite key={kind} kind={kind} link={(kind === "gfc" ? answer.gfc2020 : answer.hansen).source.link} />
                  ))}</p>)}
                  {account && turn.evidence.notes.length > 0 && !turn.explanation && (
                    <button type="button" data-plot-chat-explain className={styles.explain} disabled={busy} onClick={() => void explain(index)}>
                      <Busy since={turn.pending} idle={CHAT_EXPLAIN} busy={AI_ASKING} />
                    </button>
                  )}
                  {turn.error && <p role="alert" className={ERROR}>{turn.error}</p>}
                  {turn.explanation && <div className={styles.explanation}>
                    <p className={styles.byline}><span aria-hidden="true">✦ </span>{turn.explanation.label} · {AI_MISTAKES}</p><p>{turn.explanation.text}</p>
                  </div>}
                </div>
              </li>
            ))}
          </ol>}
      {!minimised && <form className={styles.form} onSubmit={submit}>
        {!account && <p className={styles.guest}><MoveLink href={signInHref("/lookup")} className={LINK}>Sign in</MoveLink> for AI explanations.</p>}
        <div className={styles.composer}>
          <input ref={input} aria-label="Question about this plot" maxLength={600} autoComplete="off" value={draft}
            placeholder={turns.length ? "Ask a follow-up…" : "Ask a question about this plot…"} onChange={event => setDraft(event.target.value)} />
          <button type="submit" aria-label="Send plot question" disabled={!draft.trim()}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 19V5m-7 7 7-7 7 7" /></svg>
          </button>
        </div>
        {account && <div className={styles.settings}>
          <select className={`${FIELD} ${styles.model}`} aria-label="Plot chat AI model" value={model} disabled={busy} onChange={event => setModel(event.target.value)}>
            <ModelOptions />
          </select>
          {usage && <UsageRing {...usage} />}
        </div>}
      </form>}
    </section>,
    place,
  );
}

/** A reply's map, as its fixed number. Where a pointer can hover, the number is the link and a
 *  tooltip names the map. On a touch screen, which has no hover, the number opens a small tile under
 *  the line, in the look of the result's information notes, naming the map, saying what it shows
 *  and linking to it (owner, 2026-11-23, review RV3). CSS shows one of the two by the device. The
 *  tile opens in the conversation rather than floating, so the phone's sheet cannot cover it. */
function Cite({ kind, link }: { kind: keyof typeof SOURCE_NUMBER; link: string }) {
  const number = SOURCE_NUMBER[kind], name = SOURCE_NAMES[kind];
  const [open, setOpen] = useState(false);
  const tile = useId();
  return (
    <>
      <Tooltip text={`${name}: ${SOURCE_EXPLANATIONS[kind]}`}>
        <a data-chat-source={kind} className={`${styles.cite} ${styles.citeHover}`} href={link}
          target="_blank" rel="noreferrer" aria-label={`Source ${number}: ${name}, opens in a new tab`}>{number}</a>
      </Tooltip>
      <span data-chat-source-touch={kind} className={styles.citeTouch}>
        <button type="button" aria-label={`Source ${number}: ${name}`} aria-expanded={open} aria-controls={tile}
          onClick={() => setOpen(!open)} className={styles.cite}>{number}</button>
        {open && <span id={tile} data-chat-source-note={kind} className={styles.citeNote}>
          <span className="block font-semibold text-ink">{name}</span>
          <span className="mt-1 block">{SOURCE_EXPLANATIONS[kind]}</span>
          <span className="mt-2 block"><a href={link} target="_blank" rel="noreferrer" className={LINK}>{CHAT_SOURCE_OPEN}</a></span>
        </span>}
      </span>
    </>
  );
}

/** How much of today's AI allowance is used, as a ring that fills; its words in the tooltip and
 *  for a screen reader. Red once none is left. */
function UsageRing({ used, limit }: Usage) {
  const share = Math.min(1, used / limit), words = aiUsage(used, limit), round = 2 * Math.PI * 7;
  return (
    <Tooltip text={words}>
      <span role="img" aria-label={words} data-ai-usage={used} data-full={used >= limit || undefined} className={styles.usage} tabIndex={0}>
        <svg viewBox="0 0 18 18" width="16" height="16" aria-hidden="true">
          <circle cx="9" cy="9" r="7" fill="none" strokeWidth="2.25" className={styles.usageTrack} />
          <circle cx="9" cy="9" r="7" fill="none" strokeWidth="2.25" strokeLinecap="round" transform="rotate(-90 9 9)"
            strokeDasharray={`${share * round} ${round}`} className={styles.usageFill} />
        </svg>
      </span>
    </Tooltip>
  );
}

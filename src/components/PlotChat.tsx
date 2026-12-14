"use client";
/**
 * PURPOSE
 *
 *   A small conversation about the open plot's result. It opens from "Chat more" once a summary is
 *   in, or from its own button when a summary failed (./PlotConversation.tsx; plan 12), under
 *   the result in the same pane. A person types
 *   a question such as "how much loss in 2022?" and gets an answer built from the figures already
 *   on screen, each with a link to its map. A signed-in person can press Explain under a reply to
 *   have the AI say what that kind of evidence means, in words with no numbers.
 *
 * SUMMARY
 *
 *   - Closed at first, as one button (owner, plan 10, P10D-2). Opened, it shares the pane with the
 *     result, about 55/45 at first with a divider that can be dragged, each scrolling on its own, the
 *     typing box always in view (P10D-6); on a
 *     phone the same, inside the result's sheet (P10D-12).
 *   - The open panel is a header with its title and a close button, an empty screen with two "Try
 *     asking" questions, the conversation and the typing box; no history or new chat (P10D-4), the
 *     questions as small pills (owner, 2026-11-22). Signed in, a row under the typing box holds
 *     the AI model menu and a ring showing how much of today's AI allowance is used (owner,
 *     2026-11-23, replacing P10D-4's "no usage bar"). It is the only model menu for the plot: the
 *     summary under the result uses the model picked here (owner, 2026-11-23).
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
 *   The look
 *     Classes, named at the top of this file (plan 14, task 6, which retired PlotChat.module.css).
 *     Colours are the palette's, so every palette and mode applies; under a finger every button
 *     takes the 36-pixel touch size; the panel never prints, since the evidence sheet holds the
 *     figures on paper.
 *
 * → ../lib/plot-chat.ts, ../lib/ai.ts, ./AiText.tsx
 * → ../../scripts/plot-chat.test.mjs, ../../scripts/chat-button-browser.mjs
 */

import { MoveLink } from "./MoveLink";
import { createPortal } from "react-dom";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { PlotAnswer } from "@/lib/lookup";
import { answerPlotQuestion, type PlotReply } from "@/lib/plot-chat";
import { signInHref } from "@/lib/sign-in-path";
import { send } from "@/lib/send";
import { AI_ASKING, AI_MISTAKES, AI_MODEL, CHAT_CLOSE, CHAT_EXPAND, CHAT_EXPLAIN, CHAT_MINIMISE, CHAT_RESTORE, CHAT_SHRINK, CHAT_SOURCE_OPEN, CHAT_SUGGESTIONS, CHAT_TITLE, CHAT_TRY, SOURCE_EXPLANATIONS, SOURCE_NAMES, aiUsage } from "@/lib/wording";
import { ModelOptions } from "./AiText";
import { useAccount } from "./Account";
import { ChatIcon, CloseIcon, ExpandIcon, GlyphButton, MinimiseIcon, RestoreIcon, ShrinkIcon } from "./icons";
import { ResultLabel } from "./ResultLabel";
import { Tooltip } from "./Tooltip";
import { useWorkspace } from "./Workspace";
import { CARD_EDGE, ERROR, FIELD_QUIET, LINK } from "./ui";
import { Busy } from "./Waiting";

/* The chat's looks, on plan 14's scale (task 6): classes rather than a style file of its own. The
 * panel is a card of its own, with every card's edge, the lookup box's (owner, 2026-11-23). */
const CHAT = `flex min-h-0 min-w-0 flex-col overflow-hidden rounded-panel bg-surface text-13 text-ink animate-rise print:hidden ${CARD_EDGE}`;
const HEADER = "flex flex-none flex-wrap items-center gap-x-3 gap-y-2 border-b border-line px-3 py-1";
/* Under a finger every button takes the lookup's 36-pixel touch size (owner, 2026-11-22, plan 10
 * task 13). */
const TOUCH = "pointer-coarse:min-h-control pointer-coarse:min-w-control";
/* "Try asking" and its questions as small pills on one line, wrapping where narrow (owner,
 * 2026-11-22, replacing P10D-4's card). */
const TRY_BUTTON = `rounded-full border border-line px-3 py-1 text-12 text-ink transition-colors hover:bg-hover ${TOUCH}`;
/* Scrolls on its own and keeps its scroll; text leaving at the foot fades rather than being cut,
 * and the padding lets the latest reply clear the fade (owner, 2026-11-23). */
const HISTORY = "min-h-0 flex-[1_1_12rem] overflow-auto overscroll-contain px-3 pt-2 pb-6 [scrollbar-width:thin] mask-b-from-[calc(100%-1.5rem)]";
const QUESTION = "max-w-[87%] self-end rounded-panel rounded-br-tip bg-accent-soft px-3 py-1";
/* A reply's map number: raised, a quarter smaller than the reply's text whatever its size, in the
 * link colour, underlined only when pointed at (owner, 2026-11-23). */
const CITE = "ms-1 px-0.5 align-super text-[.75em] font-semibold leading-none text-accent no-underline underline-offset-2 hover:underline";
const BYLINE = "text-12 text-muted";
/* The per-reply AI button (review R33-W2), switched off while any explanation is being written. */
const EXPLAIN = `mt-2 rounded-full border border-outline px-2 py-0.5 text-12 text-ink transition-colors hover:not-disabled:bg-hover disabled:text-faint ${TOUCH}`;
/* Clicked into, the accent edge; the ring for the keyboard only (owner, 2026-11-21; globals.css
 * `data-keys`). The box inside draws no ring of its own, hence its `!`: the app's keyboard ring
 * sits outside Tailwind's layers and would otherwise win. */
const COMPOSER = "flex items-center rounded-panel border border-outline bg-surface py-0.5 ps-3 pe-1 focus-within:border-accent key-focus:outline-2 key-focus:outline-offset-1 key-focus:outline-accent";
const SEND = `grid size-8 place-items-center rounded-full bg-accent text-on-accent transition-colors disabled:bg-raised disabled:text-faint ${TOUCH}`;

type Explanation = { label: string; text: string };
/* Fixed per map, so a number means the same map in every reply of the conversation. */
const SOURCE_NUMBER = { gfc: 1, hansen: 2 } as const;
type Usage = { used: number; limit: number };
type Turn = { question: string; evidence: PlotReply; explanation?: Explanation; error?: string; pending: boolean };

/** Kept for the open plot only. Closing it, or shrinking to a phone, keeps the conversation.
 *  `host` holds the button, at the result's foot; `panelHost`, where there is one (a desktop's
 *  result column), holds the opened chat as a card of its own, and the phone's sheet holds both. */
export function PlotChat({ answer, host, panelHost, model, onModelChange, open, onOpenChange, focusRequest }: { answer: PlotAnswer; host: HTMLElement | null; panelHost?: HTMLElement | null; model: string; onModelChange: (model: string) => void; open: boolean; focusRequest: number; onOpenChange: (open: boolean) => void }) {
  const account = useAccount();
  const { expanded, setExpanded, setChat } = useWorkspace();
  const [foldedAt, setFoldedAt] = useState<number | null>(null);
  const focusSeen = useRef(0);
  /* Folding is the desktop column's; the phone's sheet has no other card to give the room to, so
   * there the chat is never folded, even one minimised before the window shrank (review RV2). */
  const minimised = foldedAt === focusRequest && !!panelHost;
  const heading = useId();
  const panel = useId();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [usage, setUsage] = useState<Usage | null>(null);
  const request = useRef<AbortController | null>(null);
  const log = useRef<HTMLOListElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => () => { request.current?.abort(); }, []);
  /* The pane offers its divider between result and chat only while the chat is open and unfolded
   * there (./Workspace.tsx ResultPane); told here, not read from the page (review of PR #50, S2). */
  const shown = open && !!host;
  useEffect(() => {
    setChat({ open: shown, folded: minimised });
    return () => setChat({ open: false, folded: false });
  }, [shown, minimised, setChat]);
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
    if (!open || focusSeen.current === focusRequest) return;
    focusSeen.current = focusRequest;
    input.current?.focus();
  }, [open, focusRequest]);
  const toggle = (next: boolean) => { setFoldedAt(null); onOpenChange(next); };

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
  if (!open) return null;
  return createPortal(
    <section id={panel} data-plot-chat="" data-minimised={minimised || undefined} aria-labelledby={heading} className={CHAT}>
      <div className={HEADER}>
        <ChatIcon />
        {/* A page frame sets the size, line and spacing of every title in it (page-looks.ts PAGE);
          * the chat's keeps its own on the file check and a saved plot, as on the lookup (review
          * PR72-R1, PR72-F2). */}
        <h2 id={heading} className="text-15! leading-(--text-15--line-height)! font-bold! tracking-normal!">{CHAT_TITLE}</h2>
        {answer.plot.name && <span className="max-w-[12ch] truncate rounded-tip bg-raised px-1.5 py-0.5 text-12 text-body" title={answer.plot.name}>{answer.plot.name}</span>}
        <span className="ms-auto inline-flex gap-0.5">
          {/* The phone's sheet has nothing to fold beside and no wider place to go (P10D-12). */}
          {panelHost && <GlyphButton name={minimised ? CHAT_RESTORE : CHAT_MINIMISE} icon={minimised ? <RestoreIcon /> : <MinimiseIcon />}
            aria-pressed={minimised} data-chat-minimise onClick={() => setFoldedAt(minimised ? null : focusRequest)} />}
          {panelHost && <GlyphButton name={expanded ? CHAT_SHRINK : CHAT_EXPAND} icon={expanded ? <ShrinkIcon /> : <ExpandIcon />}
            aria-pressed={!!expanded} data-chat-expand onClick={() => setExpanded(!expanded)} />}
          <GlyphButton name={CHAT_CLOSE} icon={<CloseIcon />} onClick={() => toggle(false)} />
        </span>
      </div>
      {minimised ? null : turns.length === 0
        ? <div className="min-h-0 flex-auto overflow-auto overscroll-contain px-3 py-2 text-muted">
            <div className="flex flex-wrap items-center gap-2">
              <p className="me-0.5 text-12">{CHAT_TRY}</p>
              {CHAT_SUGGESTIONS.map(question => <button key={question} type="button" data-chat-suggestion className={TRY_BUTTON} onClick={() => ask(question)}>{question}</button>)}
            </div>
          </div>
        : <ol ref={log} className={HISTORY} aria-label="Plot conversation" aria-live="polite" aria-relevant="additions text" tabIndex={0}>
            {turns.map((turn, index) => (
              <li key={index} className="flex flex-col items-start gap-2 wrap-anywhere not-first:mt-3">
                <p className={QUESTION}><span className="sr-only">You asked: </span>{turn.question}</p>
                <div className="max-w-[95%] leading-[1.45] [&_p+p]:mt-1">
                  {turn.evidence.label && <ResultLabel label={turn.evidence.label} />}
                  {turn.evidence.lines.map((line, i, all) => <p key={line}>{line}{i === all.length - 1 && turn.evidence.sources.map(kind => (
                    <Cite key={kind} kind={kind} link={(kind === "gfc" ? answer.gfc2020 : answer.hansen).source.link} />
                  ))}</p>)}
                  {account && turn.evidence.notes.length > 0 && !turn.explanation && (
                    <button type="button" data-plot-chat-explain className={EXPLAIN} disabled={busy} onClick={() => void explain(index)}>
                      <Busy since={turn.pending} idle={CHAT_EXPLAIN} busy={AI_ASKING} />
                    </button>
                  )}
                  {turn.error && <p role="alert" className={ERROR}>{turn.error}</p>}
                  {turn.explanation && <div className="mt-2 rounded-control bg-accent-soft p-2">
                    <p className={`${BYLINE} mb-1`}><span aria-hidden="true">✦ </span>{turn.explanation.label} · {AI_MISTAKES}</p><p>{turn.explanation.text}</p>
                  </div>}
                </div>
              </li>
            ))}
          </ol>}
      {!minimised && <form className="flex-none px-3 py-2" onSubmit={submit}>
        {!account && <p className={`${BYLINE} mb-1 text-center`}><MoveLink href={signInHref("/lookup")} className={LINK}>Sign in</MoveLink> for AI explanations.</p>}
        <div className={COMPOSER}>
          <input ref={input} className="min-h-control min-w-0 flex-1 bg-transparent text-ink focus:outline-none!" aria-label="Question about this plot" maxLength={600} autoComplete="off" value={draft}
            placeholder={turns.length ? "Ask a follow-up…" : "Ask a question about this plot…"} onChange={event => setDraft(event.target.value)} />
          <button type="submit" aria-label="Send plot question" disabled={!draft.trim()} className={SEND}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 19V5m-7 7 7-7 7 7" /></svg>
          </button>
        </div>
        {account && <div className="mt-1 flex items-center justify-end gap-2">
          <select className={FIELD_QUIET} aria-label={AI_MODEL} value={model} disabled={busy} onChange={event => onModelChange(event.target.value)}>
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
        <a data-chat-source={kind} className={`${CITE} [@media(hover:none)]:hidden`} href={link}
          target="_blank" rel="noreferrer" aria-label={`Source ${number}: ${name}, opens in a new tab`}>{number}</a>
      </Tooltip>
      <span data-chat-source-touch={kind} className="hidden [@media(hover:none)]:inline">
        <button type="button" aria-label={`Source ${number}: ${name}`} aria-expanded={open} aria-controls={tile}
          onClick={() => setOpen(!open)} className={`${CITE} min-w-6 cursor-pointer py-0.5`}>{number}</button>
        {open && <span id={tile} data-chat-source-note={kind} className="mt-2 block rounded-control bg-overlay px-3 py-2 text-13 leading-[1.45] text-body wrap-anywhere">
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
      <span role="img" aria-label={words} data-ai-usage={used} data-full={used >= limit || undefined} className="group inline-grid place-items-center rounded-full" tabIndex={0}>
        <svg viewBox="0 0 18 18" width="16" height="16" aria-hidden="true">
          <circle cx="9" cy="9" r="7" fill="none" strokeWidth="2.25" className="stroke-line" />
          <circle cx="9" cy="9" r="7" fill="none" strokeWidth="2.25" strokeLinecap="round" transform="rotate(-90 9 9)"
            strokeDasharray={`${share * round} ${round}`} className="stroke-accent transition-[stroke-dasharray] group-data-full:stroke-error" />
        </svg>
      </span>
    </Tooltip>
  );
}

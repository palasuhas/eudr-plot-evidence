"use client";
/**
 * PURPOSE
 *
 *   What happens when a person presses Look up on what they typed or pasted. If the app's own code
 *   can read coordinates in it, the maps are searched at once. If code finds no coordinates at all,
 *   as in a sentence such as "the farm is at 9°55' south, 63° west", the text's lines with numbers or
 *   directions go to the AI (the server drops the rest, ../lib/ai.ts), which points at the coordinates; the person then checks them before any map is searched.
 *
 * SUMMARY
 *
 *   - Nothing goes to the AI while typing, and nothing without Look up being pressed; the page says
 *     beforehand that it will (review of PR #50, H1, in ./PlotLookup.tsx).
 *   - A text code read but found wrong, such as a bad radius, is never sent: the person fixes it.
 *   - A text with no line that could hold a coordinate is not sent either: the page says code
 *     could not read it, with no AI notice and no sign-in asked (review PR68-4).
 *   - A signed-out person is asked to sign in first; the text stays as it was and the reading
 *     carries on once they have.
 *   - Editing the text, changing the radius or the way, or pressing Cancel drops a reading in
 *     progress, and a late answer for an older text is thrown away.
 *   - Nothing typed is stored or logged.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The key
 *     The text, radius, swap and way as one string. Each key gets an AbortController (`gate`); a
 *     change of key aborts it, so a reply or a sign-in resume for an older key does nothing.
 *   The AI's answer
 *     Only its pairs and its label are used. The pairs go through read-place.ts's placeIn by the
 *     same rules as code's own reading, and the server (../lib/ai.ts) has already kept only numbers
 *     written in the text. The AI always uses the first model in ../lib/ai-models.ts.
 *
 * → ./PlotLookup.tsx, ./useSignInAction.ts, ../lib/read-place.ts, ../lib/ai.ts
 * → ../../scripts/lookup-intake-browser.mjs
 */
import { useEffect, useRef, useState } from "react";
import { extractionEligible, linesToSend, LOCATE_TEXT_LIMIT, placeIn, type Pair, type Read } from "@/lib/read-place";
import { MODELS } from "@/lib/ai-models";
import { send } from "@/lib/send";
import { useSignInAction } from "./useSignInAction";
import { AI_TEXT_TOO_LONG } from "@/lib/wording";

type Snapshot = { text: string; radius: string; way: string };
type State = {
  key: string;
  phase: "extracting" | "confirm" | "error";
  since?: number;
  pairs?: Pair[];
  swapped?: boolean;
  label?: string;
  error?: string;
};
type Lookup = (place: Record<string, unknown>, signal: AbortSignal) => Promise<void>;

const asPlace = (pairs: Pair[], radius: string, swap: boolean) => placeIn(pairs.map((pair) => ({ pair, known: false })), radius, swap);

export function useLookupIntake(input: Snapshot, code: Read, lookup: Lookup) {
  const key = JSON.stringify(input);
  const [state, setState] = useState<State | null>(null);
  const request = useRef<AbortController | null>(null);
  const gate = useRef<AbortController | null>(null);
  const signIn = useSignInAction();

  /* The sign-in window keeps this component mounted; editing or leaving the way cancels. */
  useEffect(() => {
    const controller = new AbortController();
    gate.current = controller;
    return () => {
      controller.abort();
      request.current?.abort();
      request.current = null;
      setState((now) => (now?.key === key && now.phase === "extracting" ? null : now));
    };
  }, [key]);

  const current = state?.key === key ? state : null;
  const prose = extractionEligible(code);
  const tooLong = prose && input.text.length > LOCATE_TEXT_LIMIT;
  /* Where no line could hold a coordinate the server would send the AI nothing, so the page says
   * code could not read the text instead of announcing an AI request (review PR68-4). */
  const willAskAi = prose && !tooLong && linesToSend(input.text) !== "";
  const swapped = current?.swapped ?? false;
  const confirmation = current?.phase === "confirm" && current.pairs ? asPlace(current.pairs, input.radius, swapped) : null;

  /* .finally, not try/finally: the React Compiler cannot yet compile a try block with no catch
   * clause (owner, 2026-12-13, plan 13 Q3). The executor turns a lookup that throws at once into a
   * rejection, so the request is let go either way. */
  async function run(place: Record<string, unknown>) {
    const controller = new AbortController();
    request.current = controller;
    await new Promise<void>((resolve) => resolve(lookup(place, controller.signal))).finally(() => {
      if (request.current === controller) request.current = null;
    });
  }
  function cancel() {
    request.current?.abort();
    request.current = null;
    setState(null);
  }
  async function submit() {
    if (request.current && !request.current.signal.aborted) return;
    const revision = gate.current;
    if (!revision || revision.signal.aborted) return;
    if ("place" in code) return run(code.place);
    if (!willAskAi) {
      setState({ key, phase: "error", error: tooLong ? AI_TEXT_TOO_LONG : code.unread });
      return;
    }
    signIn(() => {
      if (revision.signal.aborted || request.current) return;
      const controller = new AbortController();
      request.current = controller;
      setState({ key, phase: "extracting", since: Date.now() });
      void send<{ pairs: Pair[]; label: string }>("/api/ai", { job: "locate", input: { text: input.text }, model: MODELS[0].id }, controller.signal).then((reply) => {
        if (revision.signal.aborted || controller.signal.aborted || request.current !== controller) return;
        request.current = null;
        if ("error" in reply) return setState({ key, phase: "error", error: reply.error });
        const read = asPlace(reply.answer.pairs, input.radius, false);
        setState("place" in read
          ? { key, phase: "confirm", pairs: reply.answer.pairs, label: reply.answer.label }
          : { key, phase: "error", error: read.unread });
      });
    });
  }
  async function confirm() {
    if (!confirmation || !("place" in confirmation) || request.current) return;
    const revision = gate.current;
    if (!revision || revision.signal.aborted) return;
    setState(null);
    await run(confirmation.place);
  }
  const swapConfirmation = () =>
    setState((now) => (now?.key === key && now.phase === "confirm" ? { ...now, swapped: !now.swapped } : now));

  return {
    submit,
    confirm,
    cancel,
    confirmation,
    swapConfirmation,
    pairs: current?.pairs?.map((pair) => (swapped ? ([pair[1], pair[0]] as Pair) : pair)),
    label: current?.label,
    error: current?.error ?? (tooLong ? AI_TEXT_TOO_LONG : undefined),
    since: current?.phase === "extracting" ? current.since ?? null : null,
    /* True where Look up would send the text to the AI, for the line that says so first. */
    willAskAi,
    canSubmit: "place" in code || willAskAi,
  };
}

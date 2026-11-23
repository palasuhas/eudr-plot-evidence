"use client";
/**
 * PURPOSE
 *
 *   The "Choose file" button on the lookup's File way. It opens a small menu with two choices:
 *   upload a plot file from the computer, or try a sample file the app carries, so a visitor
 *   without a file of their own can see how it works.
 *
 * SUMMARY
 *
 *   - Both choices go through the same reader as a dropped file, so the sample is checked exactly
 *     as an upload is.
 *   - The menu closes with Escape or a click elsewhere; the arrow keys, Home and End move between
 *     its two choices.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The menu is a native popover (`popover="auto"`), which brings its own light dismissal. It is
 *   placed under the button, or above it where there is no room below, and kept inside the window.
 *   The sample is ../data/sample-plot.json, made into a File and handed to `takeFile`, PlotLookup's
 *   one reader. The hidden file input is emptied after each pick, so the same file can be picked again.
 *
 * → ./PlotLookup.tsx, ../data/sample-plot.json
 * → ../../scripts/plot-file-browser.mjs
 */
import { useId, useRef, type KeyboardEvent, type ToggleEvent } from "react";
import { GREY_SM } from "./ui";
import { CHOOSE_FILE, CHOOSE_PLOT_FILE, TRY_SAMPLE_FILE, UPLOAD_FILE } from "@/lib/wording";
import sample from "@/data/sample-plot.json";

const CHOICE = `${GREY_SM} flex w-full justify-start`;

export function PlotFileMenu({ takeFile }: { takeFile: (file?: File) => void }) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  function choose(action: () => void) {
    menu.current?.hidePopover();
    trigger.current?.focus();
    action();
  }
  function placed(event: ToggleEvent<HTMLDivElement>) {
    if (event.newState !== "open" || !trigger.current) return;
    const at = trigger.current.getBoundingClientRect();
    const element = event.currentTarget;
    element.style.left = `${Math.max(8, Math.min(at.right - element.offsetWidth, innerWidth - element.offsetWidth - 8))}px`;
    const below = at.bottom + element.offsetHeight + 8 <= innerHeight;
    element.style.top = `${Math.max(8, below ? at.bottom + 6 : at.top - element.offsetHeight - 6)}px`;
    element.querySelector<HTMLButtonElement>("button")?.focus();
  }
  function key(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.currentTarget.hidePopover();
      trigger.current?.focus();
      return;
    }
    const buttons = [...event.currentTarget.querySelectorAll("button")];
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next = event.key === "ArrowDown" ? (at + 1) % buttons.length
      : event.key === "ArrowUp" ? (at + buttons.length - 1) % buttons.length
      : event.key === "Home" ? 0
      : event.key === "End" ? buttons.length - 1
      : null;
    if (next === null) return;
    event.preventDefault();
    buttons[next]?.focus();
  }

  return (
    <span className="inline-flex">
      <button ref={trigger} type="button" className={GREY_SM} popoverTarget={id} aria-haspopup="menu">{CHOOSE_FILE}</button>
      <input
        ref={input}
        type="file"
        hidden
        accept=".geojson,.json,.csv,.txt,application/geo+json,application/json,text/csv,text/plain"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          takeFile(file);
        }}
      />
      <div
        id={id}
        ref={menu}
        popover="auto"
        role="menu"
        aria-label={CHOOSE_PLOT_FILE}
        className="fixed inset-auto m-0 max-w-[calc(100vw-16px)] rounded-control border border-line bg-overlay p-1 shadow-float"
        onToggle={placed}
        onKeyDown={key}
      >
        <button type="button" role="menuitem" className={CHOICE} onClick={() => choose(() => input.current?.click())}>{UPLOAD_FILE}</button>
        <button
          type="button"
          role="menuitem"
          className={CHOICE}
          onClick={() => choose(() => takeFile(new File([JSON.stringify(sample, null, 2)], "sample-plot.geojson", { type: "application/geo+json" })))}
        >
          {TRY_SAMPLE_FILE}
        </button>
      </div>
    </span>
  );
}

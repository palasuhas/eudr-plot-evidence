"use client";
/**
 * PURPOSE
 *
 *   The four tabs of a plot's result: Overview, Loss by year, Satellite pictures and Ask. One box
 *   shows one of them at a time, so a person always knows where each thing is and nothing on a
 *   desktop has to be dragged, folded or scrolled past to reach it.
 *
 * SUMMARY
 *
 *   - One row of tabs in the lookup's switch look; where the box is narrower than the row, the row
 *     scrolls sideways and the chosen tab is kept in view.
 *   - The left and right arrow keys, Home and End move between tabs, as a tab bar's do.
 *   - Choosing a tab asks for nothing: the pictures and the AI still wait for their own buttons.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Tab, panelOf
 *     The first three tabs share one panel, the printable evidence, whose parts
 *     ./LookupWorkspace.module.css shows by its `data-tab`; Ask has a panel of its own, since the
 *     chat scrolls inside itself. ./Workspace.tsx PaneBody draws both panels.
 *
 * → ./PlotLookup.tsx, ./Workspace.tsx, ../../scripts/result-tabs-browser.mjs
 */
import { useEffect, useRef, type KeyboardEvent } from "react";
import { RESULT_TABS, RESULT_TABS_NAME } from "@/lib/wording";
import styles from "./LookupWorkspace.module.css";

export type Tab = "overview" | "years" | "pictures" | "ask";
const TABS: Tab[] = ["overview", "years", "pictures", "ask"];

export const tabId = (tab: Tab) => `result-tab-${tab}`;
export const panelOf = (tab: Tab) => (tab === "ask" ? "result-ask" : "result-evidence");

export function ResultTabs({ tab, onTab }: { tab: Tab; onTab: (tab: Tab) => void }) {
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = list.current, chosen = row?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (row && chosen) row.scrollLeft = chosen.offsetLeft - (row.clientWidth - chosen.offsetWidth) / 2;
  }, [tab]);

  function move(event: KeyboardEvent) {
    const at = TABS.indexOf(tab), last = TABS.length - 1;
    const to = { ArrowRight: at === last ? 0 : at + 1, ArrowLeft: at === 0 ? last : at - 1, Home: 0, End: last }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    onTab(TABS[to]);
    list.current?.querySelectorAll<HTMLElement>('[role="tab"]')[to].focus();
  }

  return (
    <div className={styles.tabRow}>
      <div ref={list} role="tablist" aria-label={RESULT_TABS_NAME} onKeyDown={move} className={styles.tabs}>
        {TABS.map((name) => (
          <button key={name} type="button" role="tab" id={tabId(name)} data-result-tab={name} aria-selected={name === tab}
            aria-controls={panelOf(name)} tabIndex={name === tab ? 0 : -1} onClick={() => onTab(name)}>
            {RESULT_TABS[name]}
          </button>
        ))}
      </div>
    </div>
  );
}

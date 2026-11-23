"use client";
/**
 * PURPOSE
 *
 *   The thin divider between two panes, such as the sidebar and the page or the result and the
 *   chat, that a person drags to give one more room. It works by mouse, by touch and by keyboard,
 *   and a screen reader announces it as a divider with its current size.
 *
 * SUMMARY
 *
 *   - Drag it, or focus it and use the arrow keys: each press moves 16 pixels, 64 with Shift.
 *   - Home and End go to the smallest and largest; Enter or a double-click puts it back as it was.
 *   - Sizes are not remembered between visits.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Adapted from Odyss's Splitter (35f4695c). A drag measures from where it started against the
 *   pane's own size, so the sidebar's width or the page's offset cause no jump. While dragging, the
 *   page carries `data-resizing`, which turns off transitions; a lost pointer, a cancel or the
 *   divider going away clears it. useBoxSize reads an element's size and follows its changes.
 *
 * → ../lib/pane-size.ts, ./Rail.tsx, ./Workspace.tsx
 * → ../../scripts/splitters-browser.mjs
 */
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { clampSize } from "@/lib/pane-size";

const STEP = 16;
const BIG_STEP = 64;

export function useBoxSize(node: HTMLElement | null) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    if (!node) return;
    const read = () => setSize({ width: node.clientWidth, height: node.clientHeight });
    read();
    const observer = new ResizeObserver(read);
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);
  return size;
}

export function Splitter({ label, axis = "x", reverse = false, value, min, max, onValue, onReset, className = "" }: {
  label: string;
  axis?: "x" | "y";
  /* True where dragging towards the start grows the pane, as for a pane on the right. */
  reverse?: boolean;
  value: number;
  min: number;
  max: number;
  onValue: (value: number) => void;
  onReset: () => void;
  className?: string;
}) {
  const drag = useRef<{ at: number; size: number } | null>(null);
  const stop = () => {
    drag.current = null;
    delete document.documentElement.dataset.resizing;
  };
  useEffect(() => stop, []);
  const where = (event: PointerEvent) => (axis === "x" ? event.clientX : event.clientY);

  function pressed(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.focus();
    drag.current = { at: where(event), size: value };
    event.currentTarget.setPointerCapture(event.pointerId);
    document.documentElement.dataset.resizing = "";
  }
  function moved(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const delta = (where(event) - drag.current.at) * (reverse ? -1 : 1);
    onValue(clampSize(drag.current.size + delta, min, max));
  }
  function released(event: PointerEvent<HTMLDivElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    stop();
  }
  function key(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      onReset();
      return;
    }
    const step = event.shiftKey ? BIG_STEP : STEP;
    const grow = axis === "y" ? "ArrowDown" : reverse ? "ArrowLeft" : "ArrowRight";
    const shrink = axis === "y" ? "ArrowUp" : reverse ? "ArrowRight" : "ArrowLeft";
    const next = event.key === grow ? value + step
      : event.key === shrink ? value - step
      : event.key === "Home" ? min
      : event.key === "End" ? max
      : null;
    if (next === null) return;
    event.preventDefault();
    onValue(clampSize(next, min, max));
  }

  return (
    <div
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-orientation={axis === "x" ? "vertical" : "horizontal"}
      aria-valuemin={Math.round(min)}
      aria-valuemax={Math.round(max)}
      aria-valuenow={Math.round(value)}
      aria-valuetext={`${Math.round(value)} pixels`}
      title={`${label}. Drag or use arrow keys; Enter resets.`}
      data-splitter={axis}
      className={className}
      onDoubleClick={onReset}
      onPointerDown={pressed}
      onPointerMove={moved}
      onPointerUp={released}
      onPointerCancel={stop}
      onLostPointerCapture={stop}
      onKeyDown={key}
    >
      <span />
    </div>
  );
}

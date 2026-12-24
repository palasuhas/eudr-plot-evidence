"use client";
/**
 * PURPOSE
 *
 *   The two buttons on the lookup's File way. "Choose file" opens the computer's own file picker.
 *   "Try a sample" puts in a plot file the app carries, so a visitor without a file of their own
 *   can see how it works.
 *
 * SUMMARY
 *
 *   - Both go through the same reader as a dropped file, so the sample is checked exactly as an
 *     upload is.
 *   - Two buttons in plain sight, not a menu: nothing said that "Choose file" opened one, and the
 *     sample was hidden inside it (owner, 2026-12-24).
 *   - The sample is offered on the start page only, while the box is empty, so a stray press never
 *     replaces what a person pasted (review PR80-R4). Beside a result the visitor has seen how it
 *     works, and the column has room for "Choose file" and "Look up".
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The sample is ../data/sample-plot.json, made into a File and handed to `takeFile`, PlotLookup's
 *   one reader. The hidden file input is emptied after each pick, so the same file can be picked
 *   again. "Try a sample" goes once its text is in, so it first hands the keyboard's focus to
 *   "Choose file". The buttons are returned without a wrapper, as the row's CSS sizes its direct children.
 *
 * → ./PlotLookup.tsx, ./LookupWorkspace.module.css, ../data/sample-plot.json
 * → ../../scripts/plot-file-browser.mjs
 */
import { useRef } from "react";
import { UploadIcon } from "./icons";
import { GREY } from "./ui";
import { CHOOSE_FILE, TRY_SAMPLE } from "@/lib/wording";
import sample from "@/data/sample-plot.json";

export function PlotFileButtons({ takeFile, offerSample }: { takeFile: (file?: File) => void; offerSample: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const choose = useRef<HTMLButtonElement>(null);

  return (
    <>
      {offerSample && (
        <button
          type="button"
          className={GREY}
          onClick={() => {
            choose.current?.focus();
            takeFile(new File([JSON.stringify(sample, null, 2)], "sample-plot.geojson", { type: "application/geo+json" }));
          }}
        >
          {TRY_SAMPLE}
        </button>
      )}
      <button ref={choose} type="button" data-choose-file className={GREY} onClick={() => input.current?.click()}><UploadIcon />{CHOOSE_FILE}</button>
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
    </>
  );
}

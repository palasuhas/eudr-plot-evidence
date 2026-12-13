"use client";

/**
 * PURPOSE
 *   Keep the plot or directory open while a visitor signs in or creates an account.
 *
 * SUMMARY
 *   The browser keeps keyboard focus in the dialog. Escape, Close and a backdrop click dismiss it.
 *
 * THE DETAIL, FOR DEVELOPERS
 *   An intercepted route has a page underneath it in history. A direct visit closes to the lookup.
 *   The window is sized to the screen and scrolls inside itself on a short one; the satellite
 *   picture keeps its left column as the window narrows. The `[&_…]` classes on the form's column
 *   reach into the form each page passes in: its gap, and its submit button, sized to its words at
 *   the form's end as every form's main button is. Its fields keep the card's own colour, as every
 *   field does (owner, 2026-12-13: no field punched into its card, no button wider than it needs).
 */

/* The window's two widths, each kept 1rem inside the screen's edges. */
const WIDE = "w-[min(51rem,calc(100%-2rem))]";
const NARROW = "w-[min(36rem,calc(100%-2rem))] px-6 pb-2 max-[32rem]:px-4";
/* The window's own heading: one size, set tight. */
const HEADING = "text-24 font-semibold tracking-[-.035em]";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { GlyphButton, CloseIcon } from "./icons";

export function AccountFrame({ children, title, intercepted, compact = false }: {
  children: ReactNode;
  title: string;
  intercepted: boolean;
  compact?: boolean;
}) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const pointerStartedOutside = useRef(false);

  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  async function dismiss() {
    const element = dialog.current;
    if (!element?.open) return;
    element.close();
    await Promise.allSettled(element.getAnimations().map((animation) => animation.finished));
    if (!element.isConnected || element.open) return;
    if (intercepted) router.back();
    else router.replace("/lookup");
  }

  // The backdrop sends its events to the dialog. Its border or scrollbar can do that too.
  function outside(event: React.PointerEvent<HTMLDialogElement> | React.MouseEvent<HTMLDialogElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    return event.target === event.currentTarget && (
      event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom
    );
  }

  const Heading = intercepted ? "h2" : "h1";
  const panel = (
    <dialog
      ref={dialog}
      aria-label={title}
      data-account-card
      className={`${compact ? NARROW : WIDE} m-auto max-h-[calc(100dvh-2rem)] max-w-none overflow-y-auto overscroll-contain rounded-panel border border-line bg-surface p-0 text-ink shadow-float`}
      onCancel={(event) => { event.preventDefault(); dismiss(); }}
      onPointerDown={(event) => { pointerStartedOutside.current = outside(event); }}
      onClick={(event) => { if (pointerStartedOutside.current && outside(event)) dismiss(); }}
    >
      {compact ? <>
        <header className="flex items-center justify-between gap-4 border-b border-line py-5">
          <Heading tabIndex={-1} autoFocus className={`${HEADING} outline-none`}>{title}</Heading>
          <GlyphButton name="Close" icon={<CloseIcon />} onClick={dismiss} />
        </header>
        {children}
      </> : <div className="grid grid-cols-[minmax(0,.72fr)_minmax(0,1fr)] max-[52rem]:grid-cols-[clamp(3.25rem,calc(50vw-7.5rem),21.5rem)_minmax(0,1fr)]">
        <div className="bg-[url(/sources/sentinel2.jpg)] bg-cover bg-position-[54%_center]" aria-hidden="true" />
        <div className="flex min-w-0 flex-col gap-3 p-4 sm:p-6 lg:p-8 xl:p-10 [&_button[type=submit]]:self-end [&_form]:gap-4 [&>p]:text-13 [&>p]:leading-[1.55]">
          <div className="flex items-center justify-between gap-4 max-[52rem]:gap-1">
            <span aria-hidden="true" className="brand-signature max-[52rem]:min-w-0 max-[52rem]:max-w-full" />
            <GlyphButton name="Close" icon={<CloseIcon />} onClick={dismiss} />
          </div>
          <Heading className={`${HEADING} mt-3 border-t border-line pt-6 leading-[1.15] [@media(max-height:42rem)]:mt-0 [@media(max-height:42rem)]:pt-3`}>{title}</Heading>
          {children}
        </div>
      </div>}
    </dialog>
  );
  return intercepted ? panel : <main id="main">{panel}</main>;
}

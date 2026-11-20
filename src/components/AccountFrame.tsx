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
 */
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { GlyphButton, CloseIcon } from "./icons";
import styles from "./AccountFrame.module.css";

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
      className={`${styles.dialog} ${compact ? styles.compact : ""}`}
      onCancel={(event) => { event.preventDefault(); dismiss(); }}
      onPointerDown={(event) => { pointerStartedOutside.current = outside(event); }}
      onClick={(event) => { if (pointerStartedOutside.current && outside(event)) dismiss(); }}
    >
      {compact ? <>
        <header className={styles.settingsHead}>
          <Heading tabIndex={-1} autoFocus className="outline-none">{title}</Heading>
          <GlyphButton name="Close" icon={<CloseIcon />} onClick={dismiss} />
        </header>
        {children}
      </> : <div className={styles.card}>
        <div className={styles.landscape} aria-hidden="true" />
        <div className={styles.content}>
          <div className={styles.masthead}>
            <span aria-hidden="true" className="brand-signature" />
            <GlyphButton name="Close" icon={<CloseIcon />} onClick={dismiss} className={styles.close} />
          </div>
          <Heading className={styles.title}>{title}</Heading>
          {children}
        </div>
      </div>}
    </dialog>
  );
  return intercepted ? panel : <main id="main">{panel}</main>;
}

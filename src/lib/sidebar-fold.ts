/**
 * PURPOSE
 *
 *   Whether the sidebar is folded to its icons, kept in one place both the sidebar and the lookup's
 *   result can reach. The person folds it with the sidebar's own button; the result's Expand folds
 *   it to make room, and shrinking opens it again unless the person had folded it before.
 *
 * SUMMARY
 *
 *   - isFolded() and subscribe(): the fold and its changes, for the sidebar to draw from.
 *   - setFolded(): the sidebar's own button.
 *   - foldForRoom() / giveRoomBack(): Expand and Shrink (owner, plan 10, P10D-5, P10D-13).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   One value and its listeners, which ../components/Rail.tsx reads with React's
 *   useSyncExternalStore, so no provider wraps the app. Plain code, so a check can run it.
 *   `before` is the fold as the person left it when Expand took it over: giving the room back
 *   opens the sidebar if it was open then, and leaves it as it is if it was folded. The server
 *   draws it open.
 *
 * → ../components/Rail.tsx, ../components/Workspace.tsx
 */
let folded = false;
let before: boolean | null = null;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((listener) => listener());

export const isFolded = () => folded;

function apply(value: boolean) {
  folded = value;
  tell();
}

/** The sidebar's own button: the person's choice, which Shrink then leaves as it is. */
export function setFolded(value: boolean) {
  before = null;
  apply(value);
}

/** Expand: fold the sidebar, remembering how the person had it. */
export function foldForRoom() {
  if (before === null) before = folded;
  apply(true);
}

/** Shrink: open the sidebar again, unless the person had folded it before Expand. */
export function giveRoomBack() {
  if (before === null) return;
  const wasFolded = before;
  before = null;
  if (!wasFolded) apply(false);
}

export function subscribe(changed: () => void) {
  listeners.add(changed);
  return () => { listeners.delete(changed); };
}

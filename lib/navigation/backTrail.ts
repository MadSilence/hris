/*
 * The in-app trail behind every back link (QA43, RULES-2026-11-30 § 1): which screens this browser tab came through,
 * each with its name and where it was scrolled. A back link returns to the last one — same tab, filter and scroll —
 * and names it; a page opened directly (a new tab, a link from an email or a notification) has no trail and its back
 * link goes to its parent.
 *
 * Kept in `sessionStorage`, which is per tab and empty in a new one — exactly "opened directly". Every read and write
 * is guarded: without storage the trail is simply empty and every back link goes to its parent.
 */

export type TrailEntry = {
  /** Path and query, as the address bar has them. */
  url: string;
  /** The screen's name as it read when it was left: `[data-back-label]` if a page sets one, else its `h1`. */
  label: string;
  /** How far `main` was scrolled. */
  scroll: number;
};

const KEY = "hris_back_trail";
const MAX = 30;

const read = (): TrailEntry[] => {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as TrailEntry[]) : [];
  } catch {
    return [];
  }
};

const write = (trail: TrailEntry[]) => {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(trail.slice(-MAX)));
  } catch {
    // No storage (a private window, blocked site data): the back links fall back to their parents.
  }
  listeners.forEach((listener) => listener());
};

const listeners = new Set<() => void>();

/** Called when the trail changes — a back link re-reads its target. */
export const subscribeToTrail = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** The screen a back link on the current one returns to, or `null` when the page was opened directly. */
export const previousScreen = (): TrailEntry | null => read().at(-1) ?? null;

/** The current screen's name: what a page marks with `data-back-label`, otherwise the text of its `h1`. */
export const screenName = (): string => {
  const main = document.querySelector("main") ?? document.body;
  const marked = main.querySelector<HTMLElement>("[data-back-label]");
  const text = marked?.dataset.backLabel ?? main.querySelector("h1")?.textContent ?? "";
  return text.replace(/\s+/g, " ").trim();
};

const mainScroll = () => document.querySelector("main")?.scrollTop ?? 0;

/** Where the person was and what the screen was called, read at the moment they act to leave it. */
let leaving: { label: string; scroll: number } | null = null;
/** The screen being shown now. */
let current: string | null = null;

/** Notes the screen's name and scroll as a click or Enter starts a navigation (a link, a row, a button). */
export const noteLeaving = () => {
  leaving = { label: screenName(), scroll: mainScroll() };
};

const pathOf = (url: string) => url.split("?")[0];

/**
 * Addresses that are a dialog over a screen, not a screen: a news post opens over the page one was on
 * (`company-hub-post-dialog`). Opening and closing one is not a move between screens — walk 2026-11-30 found the post's
 * address on the trail, so the News page's back link read "News" and reopened the post.
 */
const OVERLAYS = [/^\/hub\/news\/[^/]+$/];
export const isOverlay = (url: string) => OVERLAYS.some((pattern) => pattern.test(pathOf(url)));

/** The screen under the dialog that is open now, while one is. */
let beneath: string | null = null;

/**
 * Called on every change of the address. Returning to the last screen on the trail takes it off (and gives back its
 * scroll); a new screen puts the one being left on it. A change of the query alone — a filter, a view — is the same
 * screen, and the trail keeps its latest address.
 */
export const recordNavigation = (url: string): { restoreScroll: number | null } => {
  const was = current;
  current = url;
  const left = leaving;
  leaving = null;
  if (was === null || was === url) return { restoreScroll: null };

  // A dialog opening over this screen, or closing back onto the screen under it: the trail does not move.
  if (isOverlay(url) && !isOverlay(was)) {
    beneath = was;
    return { restoreScroll: null };
  }
  if (isOverlay(was) && !isOverlay(url) && (beneath === null || pathOf(beneath) === pathOf(url))) {
    beneath = null;
    return { restoreScroll: null };
  }
  if (isOverlay(was)) beneath = null;

  const trail = read();
  const top = trail.at(-1);
  if (top && top.url === url) {
    trail.pop();
    write(trail);
    return { restoreScroll: top.scroll };
  }
  if (pathOf(was) === pathOf(url)) return { restoreScroll: null };

  trail.push({ url: was, label: left?.label ?? "", scroll: left?.scroll ?? 0 });
  write(trail);
  return { restoreScroll: null };
};

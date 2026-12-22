import { earlierScreens } from "@/lib/navigation/backTrail";

/*
 * Back in one's own account after viewing as someone: the page stays if the account may open it; a refused page
 * steps back through this tab's earlier screens to the nearest one it may open, and Home ends the walk. Whether a page
 * is refused is only known once it has drawn, so the walk is kept per tab and taken one step per refusal.
 */

const KEY = "hris_return_to_account";
const HOME = "/dashboard";
/** A walk not stepped on in this long is over: a later refusal is an ordinary one. */
const STALE_MS = 15_000;

type Walk = { left: string[]; at: number };

const read = (): Walk | null => {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    const walk = raw ? (JSON.parse(raw) as Walk) : null;
    return walk && Array.isArray(walk.left) && typeof walk.at === "number" ? walk : null;
  } catch {
    return null;
  }
};

const write = (walk: Walk | null) => {
  try {
    if (walk) window.sessionStorage.setItem(KEY, JSON.stringify(walk));
    else window.sessionStorage.removeItem(KEY);
  } catch {
    // No storage: a refused page shows its own way home.
  }
};

/** Starts the way back from the page in view; the earlier screens are the candidates, nearest first, each once. */
export const beginReturnToAccount = (current: string, now = Date.now()) => {
  const seen = new Set([current]);
  const left = earlierScreens().filter((url) => !seen.has(url) && seen.add(url));
  write({ left, at: now });
};

/** Where a refused page sends the reader on the way back — the next earlier screen, else Home — or null outside it. */
export const nextAfterRefusal = (now = Date.now()): string | null => {
  const walk = read();
  if (!walk || now - walk.at > STALE_MS) {
    write(null);
    return null;
  }
  const [next, ...left] = walk.left;
  if (!next) {
    write(null);
    return HOME;
  }
  write({ left, at: now });
  return next;
};

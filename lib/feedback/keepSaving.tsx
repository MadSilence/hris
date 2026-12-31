"use client";

import { toast } from "sonner";
import { WifiDisconnected01Icon } from "@hugeicons/core-free-icons";
import { ActionStatus } from "@/components/models/ActionStatus";
import { Icon } from "@/components/desact/icon";
import { showSuccess } from "@/lib/errors/errorToast";

type Words = { offline: string; back: string };
type Kept = { send: () => Promise<unknown>; words: Words };

const RETRY_MS = 5000;
const TOAST_ID = "no-internet";

/** What still has to reach the server, by what it saves. Outside any component: leaving the page must not lose it. */
const waiting = new Map<string, Kept>();
let timer: ReturnType<typeof setTimeout> | null = null;
let trying = false;

/** What Chrome, Firefox and Safari say when a request never got there. */
const NEVER_ARRIVED = /failed to fetch|networkerror|network error|load failed|connection was lost|fetch failed/i;

/**
 * A server action that never got there rejects; one that got there and was refused answers with an envelope. A mistake
 * in our own code is a `TypeError` too, and only the words tell them apart.
 */
const notConnected = (error: unknown): boolean =>
  (typeof navigator !== "undefined" && navigator.onLine === false) || (error instanceof TypeError && NEVER_ARRIVED.test(error.message));

const refused = (answer: unknown): boolean =>
  typeof answer === "object" && answer !== null && (answer as { status?: unknown }).status === ActionStatus.ERROR;

const plan = () => {
  if (timer) clearTimeout(timer);
  timer = waiting.size > 0 ? setTimeout(() => void retry(), RETRY_MS) : null;
};

const retry = async () => {
  if (trying) return;
  trying = true;
  let words: Words | null = null;
  try {
    for (const [key, kept] of [...waiting]) {
      let saved = false;
      try {
        saved = !refused(await kept.send());
      } catch (error) {
        if (notConnected(error)) return;
      }
      // Something newer may have been kept, or this one forgotten, while it was on its way.
      if (waiting.get(key) === kept) {
        waiting.delete(key);
        if (saved) words = kept.words;
      }
    }
  } finally {
    trying = false;
    plan();
  }
  if (waiting.size > 0) return;
  toast.dismiss(TOAST_ID);
  window.removeEventListener("online", onOnline);
  // Refused once it got there: "saved" would be untrue, and a draft's refusal interrupts nobody.
  if (words) showSuccess(words.back);
};

const onOnline = () => void retry();

/**
 * Saves what is typed as it is typed. With no connection it says so until the connection is back, keeps trying with the
 * latest `send` of that `key`, and says when everything is saved. Any other failure is the caller's, as before.
 */
export const keepSaving = async <T,>(key: string, send: () => Promise<T>, words: Words): Promise<T | null> => {
  if (waiting.has(key)) {
    waiting.set(key, { send, words });
    void retry();
    return null;
  }
  try {
    return await send();
  } catch (error) {
    if (!notConnected(error)) throw error;
    waiting.set(key, { send, words });
    toast(words.offline, {
      id: TOAST_ID,
      duration: Infinity,
      closeButton: false,
      dismissible: false,
      icon: <Icon icon={WifiDisconnected01Icon} className="text-status-pending-text" />,
    });
    window.addEventListener("online", onOnline);
    plan();
    return null;
  }
};

/** What was kept went out another way — submitted — or is not wanted any more. */
export const forgetSaving = (key: string) => {
  if (!waiting.delete(key) || waiting.size > 0) return;
  plan();
  toast.dismiss(TOAST_ID);
  window.removeEventListener("online", onOnline);
};

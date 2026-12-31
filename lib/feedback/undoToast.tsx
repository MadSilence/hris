"use client";

import * as React from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { showError, toastText } from "@/lib/errors/errorToast";

/**
 * One line that names a thing: when it is too long the name is cut, never what happened to it. The words may stand on
 * either side of the name.
 */
export const NamedLine: React.FC<{ message: string; name: string }> = ({ message, name }) => {
  const at = name ? message.indexOf(name) : -1;
  if (at < 0) return <span className="block truncate">{message}</span>;
  const before = message.slice(0, at);
  const after = message.slice(at + name.length);
  return (
    <span className="flex min-w-0" title={message}>
      {before && <span className="max-w-full shrink-0 truncate whitespace-pre">{before}</span>}
      <span className="min-w-8 shrink-[999] truncate">{name}</span>
      {after && <span className="min-w-0 truncate whitespace-pre">{after}</span>}
    </span>
  );
};

/**
 * "Done — undo?" for five seconds: the act is already sent; Undo calls its inverse. Only for an already reversible
 * act — never a replacement for a confirmation dialog. An answer that journals, notifies or triggers uses
 * `holdWithUndo`. Nothing is held in the browser.
 */
export const showUndoToast = ({
  message,
  name,
  onUndo,
}: {
  /**
   * What just happened, in the past tense: "Annual Leave archived". A node when part of it must give way first — a long
   * name is cut, the verb kept.
   */
  message: React.ReactNode;
  /** The thing a plain message names: it is cut before the rest of the line. */
  name?: string;
  /** Puts it back. Its failure is surfaced as an ordinary error card. */
  onUndo: () => void | Promise<unknown>;
}) => {
  let settled = false;
  const show = (duration: number, id?: string | number) =>
    toast.custom(card, { duration, ...(id === undefined ? {} : { id }) });
  const card = (toastId: string | number) => (
      <UndoCard
        onKeyboardFocus={(on) => {
          if (!settled) show(on ? Infinity : UNDO_WINDOW_MS, toastId);
        }}
        message={typeof message === "string" ? toastText(message) : message}
        name={name}
        onUndo={async () => {
          // Dismiss first: the undo is what the reader asked for, and leaving the card up while it
          // runs invites a second press against a window that is already closing.
          if (settled) return;
          settled = true;
          toast.dismiss(toastId);
          try {
            await onUndo();
          } catch (error) {
            showError(error);
          }
        }}
      />
  );
  return show(UNDO_WINDOW_MS);
};

/** A click focuses its button too; only a focus the browser draws a ring for came from the keyboard. */
const byKeyboard = (element: Element): boolean => {
  try {
    return element.matches(":focus-visible");
  } catch {
    return false;
  }
};

/** Whether the last thing the reader did was on the keyboard: a card that answers it is then one Tab away. */
let lastByKeyboard = false;
if (typeof window !== "undefined") {
  window.addEventListener("keydown", () => { lastByKeyboard = true; }, true);
  window.addEventListener("pointerdown", () => { lastByKeyboard = false; }, true);
}

/**
 * The cards are the last thing in the page, dozens of Tabs away. After an act on the keyboard the first Tab goes to Undo,
 * and Tab past the card returns to where the reader was. The focus does not move by itself: a second Enter would undo.
 */
const useFirstTabOnUndo = (card: React.RefObject<HTMLDivElement | null>, undo: React.RefObject<HTMLButtonElement | null>) => {
  React.useEffect(() => {
    if (!lastByKeyboard) return;
    let reached = false;
    let returnTo: HTMLElement | null = null;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || e.defaultPrevented) return;
      const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      if (!reached) {
        // An open window keeps the focus inside itself.
        if (e.shiftKey || active?.closest("[role='dialog'],[role='alertdialog']") || !undo.current) return;
        reached = true;
        returnTo = active === document.body ? null : active;
        e.preventDefault();
        undo.current.focus();
        return;
      }
      if (!e.shiftKey && active === undo.current && card.current && returnTo?.isConnected) {
        e.preventDefault();
        returnTo.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [card, undo]);
};

/** Five seconds, as every toast. Named so a caller widening it has to say so. */
export const UNDO_WINDOW_MS = 5000;

/**
 * The card both kinds of Undo show: the round Pine check, what happened, and Undo as the one text action in the accent — no
 * icon on it, no close button, no bar. It goes on its own when its window ends.
 */
export const UndoCard: React.FC<{
  message: React.ReactNode;
  /** The thing a plain message names. */
  name?: string;
  onUndo: () => void;
  /** A second text action before Undo — "View page" after a publish. */
  action?: { label: string; onClick: () => void };
  /** The keyboard reached the card, or left it: five seconds are too few to find a button without a mouse. */
  onKeyboardFocus?: (on: boolean) => void;
}> = ({ message, name, onUndo, action, onKeyboardFocus }) => {
  const t = useTranslations("common");
  const card = React.useRef<HTMLDivElement>(null);
  const undo = React.useRef<HTMLButtonElement>(null);
  useFirstTabOnUndo(card, undo);
  const report = React.useRef(onKeyboardFocus);
  React.useEffect(() => {
    report.current = onKeyboardFocus;
  });

  // On Sonner's own box, not on this one: Tab stops on the box first, and it would be gone before the next press.
  React.useEffect(() => {
    const box = card.current?.closest<HTMLElement>("[data-sonner-toast]") ?? card.current;
    if (!box) return;
    let focused = false;
    const enter = (e: FocusEvent) => {
      if (focused || !(e.target instanceof Element) || !byKeyboard(e.target)) return;
      focused = true;
      report.current?.(true);
    };
    const leave = (e: FocusEvent) => {
      if (!focused || (e.relatedTarget instanceof Node && box.contains(e.relatedTarget))) return;
      focused = false;
      report.current?.(false);
    };
    box.addEventListener("focusin", enter);
    box.addEventListener("focusout", leave);
    return () => {
      box.removeEventListener("focusin", enter);
      box.removeEventListener("focusout", leave);
    };
  }, []);

  return (
    // Sonner draws the card around a custom toast too; a second border and shadow here would nest one card in another.
    <div ref={card} role="status" className="flex min-w-0 flex-1 items-center gap-3">
      <Icon icon={CheckmarkCircle02Icon} className="flex-none text-status-approved-icon" />
      <p className="min-w-0 flex-1 truncate">
        {typeof message === "string" && name ? <NamedLine message={message} name={name} /> : message}
      </p>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="ml-auto shrink-0 rounded-control px-2 py-1 text-body font-medium text-accent-text hover:bg-accent-subtle"
        >
          {action.label}
        </button>
      )}
      <button
        ref={undo}
        type="button"
        onClick={onUndo}
        className="ml-auto shrink-0 rounded-control px-2 py-1 text-body font-medium text-accent-text hover:bg-accent-subtle"
      >
        {t("actions.undo")}
      </button>
    </div>
  );
};

"use client";

import * as React from "react";
import { createPortal } from "react-dom";

/*
 * What stays usable while a centred dialog is open: noddo's tab and panel, and the toasts. A Radix dialog is modal — it takes the
 * pointer, holds the focus, stops the wheel and hides the rest from a screen reader — so each of the four is let
 * through here for what is marked `data-beside-dialogs`.
 */
const MARK = "data-beside-dialogs";

export const isBesideDialogs = (target: EventTarget | null): boolean =>
  target instanceof Element && target.closest(`[${MARK}]`) !== null;

/*
 * The focus trap and the scroll lock listen on `document` from the moment a dialog opens. This listens there too and
 * earlier, so stopping the event here keeps it from them alone: everything below `document` and React have had it.
 */
const useLetThrough = () => {
  React.useLayoutEffect(() => {
    const pass = (event: Event) => {
      const into = event instanceof FocusEvent && event.type === "focusout" ? event.relatedTarget : event.target;
      if (isBesideDialogs(into)) event.stopImmediatePropagation();
    };
    const events = ["focusin", "focusout", "wheel", "touchmove"];
    events.forEach((name) => document.addEventListener(name, pass, { passive: true }));
    return () => events.forEach((name) => document.removeEventListener(name, pass));
  }, []);
};

const InsideContext = React.createContext(false);

/** The strip beside the page. `width` is what it takes of the window now; a dialog centres itself in the rest. */
export const BesideDialogs: React.FC<React.ComponentProps<"div"> & { width: string | null }> = ({ width, ...props }) => {
  useLetThrough();
  React.useEffect(() => {
    if (!width) return;
    const root = document.documentElement.style;
    root.setProperty("--beside-dialog", width);
    root.setProperty("--beside-dialog-gap", "4rem");
    return () => {
      root.removeProperty("--beside-dialog");
      root.removeProperty("--beside-dialog-gap");
    };
  }, [width]);
  return (
    <InsideContext.Provider value={true}>
      {/* `aria-live="off"` announces nothing: it is how the library that hides the page behind a dialog spares a part. */}
      <div {...{ [MARK]: "" }} aria-live="off" {...props} />
    </InsideContext.Provider>
  );
};

/** The toasts: at the end of the page, so no part of it holds them under a dialog's dim, and as usable as the strip. */
export const OverDialogs: React.FC<React.PropsWithChildren> = ({ children }) => {
  useLetThrough();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(
    <div {...{ [MARK]: "" }} className="pointer-events-auto">
      {children}
    </div>,
    document.body,
  );
};

/** For a menu, a popover or a tooltip opened from the strip: over it, and as usable as the strip itself. */
export const useBesideDialogs = (): { className: string | undefined; mark: Record<string, string> } => {
  const inside = React.useContext(InsideContext);
  return inside ? { className: "z-[70]", mark: { [MARK]: "" } } : NOWHERE;
};
const NOWHERE = { className: undefined, mark: {} };

/* The centred dialogs on screen, the last one on top. */
let open: readonly HTMLElement[] = [];
const listeners = new Set<() => void>();
const publish = (next: readonly HTMLElement[]) => {
  open = next;
  listeners.forEach((listener) => listener());
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
const NONE: readonly HTMLElement[] = [];

/** The dialog on top, or null. */
export const useTopDialog = (): HTMLElement | null =>
  React.useSyncExternalStore(subscribe, () => open, () => NONE).at(-1) ?? null;

/** Where a centred dialog sits: in the middle of what the strip leaves, and never wider than that. */
export const DIALOG_PLACE =
  "fixed top-1/2 left-[calc((100%-var(--beside-dialog,0px))/2)] w-[calc(100%-var(--beside-dialog,0px)-var(--beside-dialog-gap,2rem))] -translate-x-1/2 -translate-y-1/2 transition-[left,width] duration-(--duration-dialog) ease-(--ease-standard) motion-reduce:transition-none";

/** A centred dialog's part of the arrangement: it is counted, and the strip's focus and presses do not close it. */
export const useDialogBeside = <T extends HTMLElement>(ref: React.ForwardedRef<T>) => {
  const node = React.useRef<T | null>(null);
  const given = React.useRef(ref);
  given.current = ref;
  // One function for the dialog's life: a caller's inline ref changes on every render, and must not recount it.
  const setRef = React.useCallback((next: T | null) => {
    if (node.current) publish(open.filter((one) => one !== node.current));
    node.current = next;
    if (next) publish([...open, next]);
    const to = given.current;
    if (typeof to === "function") to(next);
    else if (to) to.current = next;
  }, []);
  return {
    ref: setRef,
    keepOpen: (event: { target: EventTarget | null; detail: { originalEvent: Event }; preventDefault: () => void }) => {
      if (isBesideDialogs(event.detail.originalEvent.target)) event.preventDefault();
    },
    keepOpenOnEscape: (event: KeyboardEvent) => {
      if (isBesideDialogs(event.target)) event.preventDefault();
    },
  };
};

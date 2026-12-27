"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/desact/button";
import { Illustration, type Scene } from "@/components/illustrations";
import { cn } from "@/lib/cn";

/**
 * Nothing exists yet — invites making the first one. Deliberately not {@link NoResults}: "your search matched nothing"
 * must not offer to create, or it would make a duplicate.
 */
export const EmptyState: React.FC<{
  /** Which ring illustration heads the block (`components/illustrations`). */
  scene: Scene;
  title: string;
  /** One line under the title; an empty string leaves the line out. */
  description: string;
  /** The create action, as the block's primary button. Omit where nobody may create. */
  onCreate?: () => void;
  createLabel?: string;
  /**
   * A rendered control instead of the create button, for a create that is a choice (a calendar from a template or by
   * hand). Bring your own gate: unlike `onCreate`, this node is rendered as given.
   */
  action?: React.ReactNode;
  /**
   * Fills the height its parent gives it — for a box with its own height that scrolls inside (the Inbox's list).
   * On a page the block fills the free area by itself ({@link useFreeArea}).
   */
  fill?: boolean;
  /** The small block, for a list that is one section of a page. Never stretched over the free area. */
  compact?: boolean;
  /** The full block inside a card of its own: the card hugs it, so it is never stretched over the free area. */
  inCard?: boolean;
  /** The title is the page's own heading: nothing else on the page is one. */
  heading?: boolean;
  className?: string;
}> = ({ scene, title, description, onCreate, createLabel, action, fill, compact, inCard, heading, className }) => {
  const Title = heading ? "h1" : "p";
  const stretches = !compact && !inCard;
  const ref = useFreeArea<HTMLDivElement>(stretches);
  const control =
    action ??
    (onCreate && createLabel ? (
      <Button glyph="add" type="button" size={compact ? "sm" : "md"} onClick={onCreate}>
        {createLabel}
      </Button>
    ) : null);
  return (
    <div
      ref={ref}
      data-slot="empty-state"
      data-free-area={stretches ? "" : undefined}
      className={cn(
        "flex w-full flex-col items-center justify-center px-6 text-center",
        compact ? "py-6" : "py-12",
        fill && "h-full",
        className,
      )}
    >
      <Illustration scene={scene} size={compact ? "s" : "m"} />
      <div data-slot="empty-state-copy" className={cn("flex flex-col gap-1.5", compact ? "mt-3" : "mt-3.5")}>
        <Title className={compact ? "text-body font-medium text-primary" : "text-section-title text-primary"}>{title}</Title>
        {description ? <p className="mx-auto max-w-md text-body whitespace-pre-line text-secondary">{description}</p> : null}
      </div>
      {control ? <div className={compact ? "mt-4" : "mt-5"}>{control}</div> : null}
    </div>
  );
};

/**
 * Centres empty, no-results and error states in the free area under the page's toolbar. A page has no height of its
 * own (the app's `<main>` scrolls), so this measures it: the block's minimum height becomes its own height plus the
 * room left at the bottom of the box that scrolls around it, following resizes.
 * Nothing scrolls around it (a dropdown, a test): it stays its own size. Two blocks in one box: the first takes the room.
 */
function useFreeArea<T extends HTMLElement>(enabled: boolean) {
  const ref = React.useRef<T>(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!enabled || !el || typeof ResizeObserver === "undefined") return;
    let box: HTMLElement | null = el.parentElement;
    while (box && box.tagName !== "MAIN" && !/^(auto|scroll)$/.test(getComputedStyle(box).overflowY)) {
      box = box.parentElement;
    }
    if (!box || box.querySelector("[data-free-area]") !== el) return;
    const scroller = box;

    /** How tall the box's content is — its children in the flow, its padding and its gaps. */
    const contentHeight = () => {
      const style = getComputedStyle(scroller);
      const children = Array.from(scroller.children).filter((child) => {
        const position = getComputedStyle(child).position;
        return position !== "absolute" && position !== "fixed";
      });
      const gap = /flex|grid/.test(style.display) ? (parseFloat(style.rowGap) || 0) * Math.max(0, children.length - 1) : 0;
      return (
        children.reduce((sum, child) => sum + child.getBoundingClientRect().height, 0) +
        gap +
        (parseFloat(style.paddingTop) || 0) +
        (parseFloat(style.paddingBottom) || 0)
      );
    };

    let frame = 0;
    const fit = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const room = scroller.clientHeight - contentHeight();
        const next = Math.max(0, Math.floor(el.getBoundingClientRect().height + room));
        const now = parseFloat(el.style.minHeight) || 0;
        if (Math.abs(next - now) >= 1) el.style.minHeight = `${next}px`;
      });
    };
    const observer = new ResizeObserver(fit);
    observer.observe(scroller);
    for (const child of Array.from(scroller.children)) observer.observe(child);
    fit();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      el.style.minHeight = "";
    };
  }, [enabled]);
  return ref;
}

/** The search matched nothing, or a filter left nothing. Offers no create action — the reason it is a separate component. */
export const NoResults: React.FC<{
  /** The second line; "Try a different word." unless given, an empty string leaves it out. */
  hint?: string;
  /** "No results" unless given; a list's search says "Nothing called “…”" ({@link ListEmptyState}). */
  title?: string;
  /** A way out — "Clear all". */
  action?: React.ReactNode;
  /** `no-results-s` for a search that missed; `no-match-s`, the funnel, for a filter that left nothing. */
  scene?: Extract<Scene, "no-results-s" | "no-match-s">;
  /** See {@link EmptyState}'s `fill`. */
  fill?: boolean;
  /**
   * `page`, the default — centred in the free area like {@link EmptyState}. `panel` — the small block inside a
   * dropdown, a dialog or a tool window.
   */
  variant?: "panel" | "page";
  className?: string;
}> = ({ hint, title, action, scene = "no-results-s", fill, variant = "page", className }) => {
  const t = useTranslations("common");
  const page = variant === "page";
  const ref = useFreeArea<HTMLDivElement>(page);
  // No "Clear search" here: the search field's own × empties it.
  const control = action;
  const line = hint ?? t("emptyState.noResultsHint");
  return (
    <div
      ref={ref}
      data-free-area={page ? "" : undefined}
      className={cn("flex w-full flex-col items-center justify-center px-6 text-center", page ? "py-12" : "py-8", fill && "h-full", className)}
    >
      <Illustration scene={scene} size="s" />
      <div className={cn("flex flex-col gap-1.5", page ? "mt-3.5" : "mt-3")}>
        <p className={page ? "text-section-title text-primary" : "text-body font-medium text-primary"}>
          {title ?? t("states.noResults")}
        </p>
        {line ? <p className="mx-auto max-w-md text-body text-secondary">{line}</p> : null}
      </div>
      {control ? <div className={page ? "mt-5" : "mt-4"}>{control}</div> : null}
    </div>
  );
};

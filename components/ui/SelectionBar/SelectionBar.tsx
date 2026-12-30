"use client";

import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import type { IconSvgElement } from "@hugeicons/react";
import { AiMagicIcon, Cancel01Icon, MoreHorizontalIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/desact/dropdown-menu";
import { cn } from "@/lib/cn";
import { useHint } from "@/components/modules/hints";

/** The nearest ancestor that scrolls vertically — what the sticky bar sticks to; null is the viewport. */
const scrollParentOf = (node: HTMLElement): HTMLElement | null => {
  for (let el = node.parentElement; el; el = el.parentElement) {
    if (/(auto|scroll)/.test(getComputedStyle(el).overflowY)) return el;
  }
  return null;
};

export type SelectionAction = {
  key: string;
  label: string;
  icon: IconSvgElement;
  /** A destructive act: a hairline before it, its icon in `declined`, its label in ink. */
  danger?: boolean;
} & ({ onClick: () => void; href?: never } | { href: string; onClick?: never });

/** Past this many the rest go into "⋯". */
const MAX_VISIBLE = 4;
/** On a narrow bar an action shows its icon only; the label stays for screen readers and as the tooltip. */
const NARROW_LABEL = "@max-[640px]:sr-only";

/**
 * The bar a list shows while rows are selected — **right above the list it acts on**, never a dark floating bar. It
 * sticks to the top of the scrolling area; Esc clears the selection.
 */
export const SelectionBar: React.FC<{
  count: number;
  onClear: () => void;
  /** Instead of "N selected" — "All 214 selected" once People took the whole filter. */
  label?: string;
  /** Beside the count — "Select all 214 matching" in People. */
  extra?: React.ReactNode;
  actions: SelectionAction[];
  /** `checkbox`: People's bar — a partial checkbox first (it clears), × last. `close`, the default: × first. */
  lead?: "close" | "checkbox";
  /** "Ask noddo" after the actions: the panel opens about exactly these rows. */
  onAskNoddo?: () => void;
  /** The rows are people: the first time some are picked, Ask noddo is pointed out. */
  offerAsk?: boolean;
  /** Laid over a table's header row where the list has no row of its own to give it: it takes the header's height. */
  overHeader?: boolean;
}> = ({ count, onClear, label, extra, actions, lead = "close", onAskNoddo, offerAsk = false, overHeader = false }) => {
  const t = useTranslations("common");
  const askHint = useHint("ask-noddo-picked", offerAsk && Boolean(onAskNoddo), { values: { count } });
  const bar = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClear();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClear]);

  // Stuck = its scroller has scrolled and the bar sits at the scroller's top edge, measured on scroll. No marker element:
  // in a `flex gap-*` column it adds a gap. An IntersectionObserver alone cannot tell "resting at the top edge" from
  // "stuck there", and the documents list rests exactly there.
  useEffect(() => {
    const node = bar.current;
    if (!node) return;
    const scroller = scrollParentOf(node);
    const target: HTMLElement | Window = scroller ?? window;
    const measure = () => {
      const scrolled = scroller ? scroller.scrollTop > 0 : window.scrollY > 0;
      const edge = scroller ? scroller.getBoundingClientRect().top : 0;
      setStuck(scrolled && node.getBoundingClientRect().top - edge <= 0.5);
    };
    measure();
    target.addEventListener("scroll", measure, { passive: true });
    return () => target.removeEventListener("scroll", measure);
  }, []);

  const shown = actions.length > MAX_VISIBLE ? actions.slice(0, MAX_VISIBLE - 1) : actions;
  const folded = actions.length > MAX_VISIBLE ? actions.slice(MAX_VISIBLE - 1) : [];

  const renderAction = (action: SelectionAction) => {
    const body = (
      <>
        <Icon icon={action.icon} size="sm" className={action.danger ? "text-status-declined-icon" : undefined} />
        <span className={NARROW_LABEL}>{action.label}</span>
      </>
    );
    const className = "h-8 gap-1.5 px-2 text-label text-primary hover:bg-mist";
    return action.href ? (
      <Button key={action.key} asChild variant="ghost" className={className} title={action.label}>
        <a href={action.href} download className="no-underline">{body}</a>
      </Button>
    ) : (
      <Button key={action.key} type="button" variant="ghost" className={className} title={action.label} onClick={action.onClick}>
        {body}
      </Button>
    );
  };

  return (
    <>
      <div
        ref={bar}
        role="region"
        aria-label={t("selection.selected", { count })}
        className={cn(
          "@container sticky top-0 z-20 flex items-center gap-1 rounded-popover border bg-card transition-shadow",
          overHeader ? "h-9" : "h-12",
          "border-accent-ring shadow-selection",
          lead === "checkbox" ? "pr-2 pl-4" : "px-2",
          stuck && "shadow-popover",
        )}
      >
        {lead === "checkbox" ? (
          <Checkbox checked="indeterminate" onCheckedChange={onClear} aria-label={t("selection.clear")} />
        ) : (
          <Button type="button" variant="ghost" size="icon-sm" aria-label={t("selection.clear")} onClick={onClear}
                  className="hover:bg-mist">
            <Icon icon={Cancel01Icon} size="sm" />
          </Button>
        )}
        <span className={cn("whitespace-nowrap text-primary tabular-nums", lead === "checkbox" ? "ml-2.5 text-body font-medium" : "text-label")}>
          {label ?? t("selection.selected", { count })}
        </span>
        {extra && lead === "checkbox" ? <span aria-hidden className="mx-2 h-5 w-px bg-divider" /> : null}
        {extra ? <span className={cn("flex items-center gap-2 whitespace-nowrap", lead === "close" && "ml-2")}>{extra}</span> : null}
        <span className="flex-1" />
        <div className="flex items-center gap-1">
          {shown.map((action) => (
            <React.Fragment key={action.key}>
              {action.danger && <span aria-hidden className="mx-1 h-5 w-px bg-divider" />}
              {renderAction(action)}
            </React.Fragment>
          ))}
          {folded.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" variant="ghost" size="icon-sm" aria-label={t("actions.moreActions")}
                        className="hover:bg-mist">
                  <Icon icon={MoreHorizontalIcon} size="sm" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {folded.map((action) =>
                  action.href ? (
                    <DropdownMenuItem key={action.key} asChild>
                      <a href={action.href} download><Icon icon={action.icon} size="sm" />{action.label}</a>
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem key={action.key} variant={action.danger ? "destructive" : "default"} onClick={action.onClick}>
                      <Icon icon={action.icon} size="sm" />
                      {action.label}
                    </DropdownMenuItem>
                  ),
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {onAskNoddo && (
            <>
              <span aria-hidden className="mx-1 h-5 w-px bg-divider" />
              <Button type="button" {...askHint} variant="ghost" size="sm" className="gap-1.5 px-2.5 text-label text-accent-text hover:bg-accent-subtle"
                      title={t("selection.askNoddo")} onClick={onAskNoddo}>
                <Icon icon={AiMagicIcon} size="sm" className="text-accent" />
                <span className={NARROW_LABEL}>{t("selection.askNoddo")}</span>
              </Button>
            </>
          )}
          {lead === "checkbox" ? (
            <Button type="button" variant="ghost" size="icon-sm" aria-label={t("selection.clear")} onClick={onClear}
                    className="hover:bg-mist">
              <Icon icon={Cancel01Icon} size="sm" />
            </Button>
          ) : null}
        </div>
      </div>
    </>
  );
};

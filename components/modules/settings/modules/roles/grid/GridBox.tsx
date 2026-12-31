"use client";

import * as React from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { cn } from "@/lib/cn";

/** `given`: by this role. `everyone`: they have it with no role. `none`: nothing. */
export type BoxTone = "given" | "everyone" | "none";

type Props = Omit<React.ComponentProps<"button">, "children"> & {
  /** What a screen reader says: the thing, whose, and the level. */
  name: string;
  tone: BoxTone;
  text?: string;
  /** Before the word. */
  icon?: React.ReactNode;
  dashed?: boolean;
  changed?: boolean;
  /** Nothing opens: drawn as it is, no button. */
  fixed?: boolean;
  /** The word alone, no box round it: a page where nothing can ever be changed. */
  plain?: boolean;
  /** One line, the rest in a tooltip; otherwise two. */
  oneLine?: boolean;
};

/** One box of an access grid: a word, or nothing. */
export const GridBox = React.forwardRef<HTMLButtonElement, Props>(function GridBox(
  { name, tone, text, icon, dashed, changed, fixed, plain, oneLine, className, ...props },
  ref,
) {
  const words = React.useRef<HTMLSpanElement>(null);
  const [cut, setCut] = React.useState(false);
  const look = cn(
    "flex h-9.5 w-full min-w-0 items-center justify-center gap-1.5 rounded-popover border px-1.5 text-hint font-medium outline-none",
    dashed && tone === "none" && "border-dashed",
    tone === "given"
      ? "border-accent/35 bg-accent-subtle text-accent-text"
      : tone === "everyone"
        ? "border-divider bg-mist text-secondary"
        : "border-field bg-card text-primary",
    !fixed && "hover:border-accent focus-visible:border-accent focus-visible:shadow-focus data-[state=open]:border-accent data-[state=open]:shadow-focus",
    className,
  );
  const inside = (
    <>
      {changed && <span aria-hidden data-slot="changed" className="size-[7px] shrink-0 rounded-pill bg-accent" />}
      {icon}
      {text && (
        <span ref={words} className={cn("min-w-0", oneLine ? "truncate" : "line-clamp-2 text-center")}>{text}</span>
      )}
    </>
  );
  if (plain) return <span role="img" aria-label={name} className="flex min-h-9.5 items-center justify-center gap-1.5 text-center text-label font-normal text-primary">{icon}{text}</span>;
  if (fixed) return <span role="img" aria-label={name} className={look}>{inside}</span>;
  const box = (
    <button
      {...props}
      ref={ref}
      type="button"
      aria-label={name}
      className={look}
      onPointerEnter={(event) => {
        const el = words.current;
        setCut(Boolean(el && (el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight + 1)));
        props.onPointerEnter?.(event);
      }}
    >
      {inside}
    </button>
  );
  return (
    <Tooltip open={cut ? undefined : false}>
      <TooltipTrigger asChild>{box}</TooltipTrigger>
      <TooltipContent side="bottom">{text}</TooltipContent>
    </Tooltip>
  );
});

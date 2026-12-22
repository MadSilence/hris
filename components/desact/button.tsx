import * as React from "react";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { Add01Icon, Tick02Icon } from "@hugeicons/core-free-icons";

import { cn } from "@/lib/cn";
import { Icon } from "./icon";
import { ApproveRing, NodRing } from "./nod";

/*
 * Buttons. `primary` one per area; `approve` approvals only; `destructive-confirm` only inside the confirmation dialog.
 * An icon button always carries an accessible name and a tooltip. With `loadingLabel` both labels share one grid cell,
 * so the width never moves.
 */
const buttonVariants = cva(
  [
    "group/approve relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-control font-medium",
    "transition-colors duration-(--duration-hover) ease-linear",
    "disabled:pointer-events-none disabled:border-transparent disabled:bg-mist disabled:text-disabled",
    "aria-[busy=true]:pointer-events-none",
    "[&_svg]:pointer-events-none",
  ],
  {
    variants: {
      variant: {
        primary: "bg-accent text-on-accent hover:bg-accent-hover active:bg-accent-strong",
        approve: "bg-accent text-on-accent hover:bg-accent-hover active:bg-accent-strong",
        secondary:
          "border border-field bg-card text-primary hover:border-strong hover:bg-subtle active:bg-mist",
        ghost: "text-primary hover:bg-mist active:bg-divider",
        destructive:
          "border border-field bg-card text-danger-text hover:border-strong hover:bg-subtle active:bg-mist",
        // `btn-destructive-confirm`: a red workspace turns it into a red outline (styles/globals.css).
        "destructive-confirm":
          "btn-destructive-confirm bg-status-declined-fill text-on-accent hover:bg-status-declined-text active:bg-status-declined-text",
        link: "h-auto px-0 text-accent-text underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-8 px-3 text-label",
        md: "h-9 px-3.5 text-body",
        lg: "h-11 px-4.5 text-card-title",
        "icon-sm": "size-8",
        icon: "size-9",
        "icon-lg": "size-11",
      },
    },
    compoundVariants: [{ variant: "link", className: "h-auto px-0" }],
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

const STACKED_LABEL = "col-start-1 row-start-1 inline-flex items-center justify-center gap-2";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /** The action is under way. Without `loadingLabel` the label should already read "Saving…", "Approving…". */
  loading?: boolean;
  /** What the button reads while `loading` ("Saving…"). Reserves the wider of the two labels; ignored with `asChild`. */
  loadingLabel?: React.ReactNode;
  /** The mark before the label: a plus on an add / create button, a tick on a complete / finish one. */
  glyph?: ButtonGlyph;
}

export type ButtonGlyph = "add" | "complete";

const GLYPHS = { add: Add01Icon, complete: Tick02Icon } as const;

/** The plus is a step larger than a tick: 18 against 16. */
const Glyph: React.FC<{ name: ButtonGlyph }> = ({ name }) => (
  <Icon icon={GLYPHS[name]} size="sm" className={cn(name === "add" && "size-[18px]")} />
);

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading = false, loadingLabel, glyph, children, onClick, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    const approve = variant === "approve";
    const stacked = !asChild && loadingLabel !== undefined;

    return (
      <Comp
        ref={ref}
        data-slot="button"
        data-variant={variant ?? "primary"}
        data-loading={loading || undefined}
        aria-busy={loading || undefined}
        data-glyph={glyph}
        className={cn(buttonVariants({ variant, size }), glyph && "gap-1.5", className)}
        onClick={loading ? undefined : onClick}
        {...props}
 >
        {loading && !approve && !stacked && <NodRing size="sm" label="" className="text-current" />}
        {approve && <ApproveRing />}
        {glyph && !stacked && !loading && <Glyph name={glyph} />}
        {stacked ? (
          <span className="inline-grid place-items-center">
            <span aria-hidden={loading || undefined} className={cn(STACKED_LABEL, glyph && "gap-1.5", loading && "invisible")}>
              {glyph && <Glyph name={glyph} />}
              {children}
            </span>
            <span aria-hidden={!loading || undefined} className={cn(STACKED_LABEL, !loading && "invisible")}>
              {!approve && <NodRing size="sm" label="" className="text-current" />}
              {loadingLabel}
            </span>
          </span>
        ) : (
          <Slottable>{children}</Slottable>
        )}
      </Comp>
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };

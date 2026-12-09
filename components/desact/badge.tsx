import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/cn";

/*
 * A small label: `neutral` a plain marker, `outline` on a tinted surface, `count` a number on the accent.
 * Not for statuses (`StatusBadge`) or user-coloured tags (`TagChip`).
 */
const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden whitespace-nowrap rounded-tag text-hint font-medium [&>svg]:pointer-events-none",
  {
    variants: {
      variant: {
        neutral: "bg-mist text-secondary",
        outline: "border border-divider bg-card text-secondary",
        count: "min-w-5 rounded-pill bg-accent px-1.5 text-on-accent",
      },
      size: {
        sm: "h-5 px-1.5",
        md: "h-6 px-2",
      },
    },
    compoundVariants: [{ variant: "count", className: "h-5 px-1.5" }],
    defaultVariants: {
      variant: "neutral",
      size: "md",
    },
  },
);

function Badge({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span";
  return <Comp data-slot="badge" className={cn(badgeVariants({ variant, size }), className)} {...props} />;
}

export { Badge, badgeVariants };

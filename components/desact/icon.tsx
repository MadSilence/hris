import * as React from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";

import { cn } from "@/lib/cn";

/*
 * The one way to draw an icon: Hugeicons Stroke Rounded. Icons take the text colour; a status icon takes its status
 * colour through `className`. An icon that means something on its own needs `label`; one beside a word stays hidden.
 */
export type IconSize = "sm" | "md" | "lg";

const PIXELS: Record<IconSize, number> = { sm: 16, md: 20, lg: 24 };

export type IconProps = Omit<React.ComponentProps<"svg">, "ref" | "strokeWidth"> & {
  icon: IconSvgElement;
  size?: IconSize;
  label?: string;
  /** One stroke everywhere; a check inside a checkbox is the one place that draws heavier. */
  strokeWidth?: number;
};

function Icon({ icon, size = "md", label, strokeWidth = 1.75, className, ...props }: IconProps) {
  return (
    <HugeiconsIcon
      icon={icon}
      size={PIXELS[size]}
      strokeWidth={strokeWidth}
      data-slot="icon"
      className={cn("shrink-0", className)}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
      {...props}
    />
  );
}

export { Icon };
export type { IconSvgElement };

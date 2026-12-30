import * as React from "react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/cn";

/*
 * The nod — the brand's only motion. Used for loaders, the Approve button, the splash screens and, as a wave of rings,
 * a person's own small celebrations, nowhere else;
 * three dots and classic spinners do not exist in noddo.
 */

const RING_SIZES = { sm: 16, md: 24, lg: 40 } as const;

export type NodRingProps = Omit<React.ComponentProps<"span">, "children"> & {
  size?: keyof typeof RING_SIZES;
  /** Read by assistive technology. Leave empty only when the text beside the ring already says it. */
  label?: string;
};

/** One nodding ring in the accent: the loader for a wait of 0.3 to 2 seconds. */
function NodRing({ size = "md", label: labelProp, className, ...props }: NodRingProps) {
  const t = useTranslations("common");
  const label = labelProp ?? t("states.loadingShort");
  const px = RING_SIZES[size];
  return (
    <span
      role={label ? "status" : undefined}
      aria-label={label || undefined}
      data-slot="nod-ring"
      className={cn("inline-flex shrink-0 items-center justify-center text-accent", className)}
      {...props}
    >
      <svg width={px} height={px} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle
          cx="12"
          cy="13"
          r="7"
          stroke="currentColor"
          strokeWidth="3"
          className="animate-nod [transform-box:fill-box] [transform-origin:center]"
        />
      </svg>
    </span>
  );
}

/** The ring before the Approve label. It dips on hover and nods while sending, via `group-hover/approve` and `data-loading`. */
function ApproveRing({ className }: { className?: string }) {
  return (
    <svg
      width="16"
      height="18"
      viewBox="0 0 16 18"
      fill="none"
      aria-hidden="true"
      data-slot="approve-ring"
      className={cn("shrink-0 text-approve-ring", className)}
    >
      <circle
        cx="8"
        cy="10"
        r="5"
        stroke="currentColor"
        strokeWidth="2.6"
        className="[transform-box:fill-box] [transform-origin:center] transition-transform duration-(--duration-hover) group-hover/approve:translate-y-[2px] group-data-[loading=true]/approve:animate-nod"
      />
    </svg>
  );
}

/** A row of rings for a small celebration: one wave runs along it every five seconds. The gap is the ring's own. */
function WaveRings({ count, size, className }: { count: number; size: "sm" | "md" | "lg"; className?: string }) {
  const { ring, stroke, gap } = WAVE_SIZES[size];
  const step = ring + gap;
  // Room above for the ring that rises.
  const lift = ring / 2;
  return (
    <svg
      width={count * step - gap}
      height={ring + lift}
      viewBox={`0 0 ${count * step - gap} ${ring + lift}`}
      fill="none"
      aria-hidden="true"
      data-slot="wave-rings"
      className={cn("wave-rings shrink-0", className)}
    >
      {Array.from({ length: count }, (_, i) => (
        <circle
          key={i}
          cx={i * step + ring / 2}
          cy={lift + ring / 2}
          r={(ring - stroke) / 2}
          stroke="currentColor"
          strokeWidth={stroke}
        />
      ))}
    </svg>
  );
}

const WAVE_SIZES = {
  sm: { ring: 14, stroke: 3, gap: 7 },
  md: { ring: 22, stroke: 4, gap: 12 },
  lg: { ring: 30, stroke: 5, gap: 15 },
} as const;

export { NodRing, ApproveRing, WaveRings };

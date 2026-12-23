import { Tick02Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

/* One step of a wizard's rail: an empty ring ahead, accent for the current step, accent with a check once done. */
export type StepState = "ahead" | "current" | "done";

export function StepRing({ state, number, className }: { state: StepState; number?: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex h-6 w-6 shrink-0 items-center justify-center rounded-pill border-2 text-hint font-semibold",
        state === "ahead" ? "border-strong text-tertiary" : "border-accent text-accent-text",
        className,
      )}
    >
      {state === "done" ? <Icon icon={Tick02Icon} size="sm" strokeWidth={2.25} /> : number}
    </span>
  );
}

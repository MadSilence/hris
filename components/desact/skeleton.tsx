import { cn } from "@/lib/cn";

/* For a wait of 2 to 10 seconds, laid out like the content it stands for. It shimmers, never pulses; still with reduced motion. */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="skeleton" aria-hidden className={cn("shimmer rounded-control", className)} {...props} />;
}

export { Skeleton };

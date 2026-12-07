import { NodRing } from "@/components/desact/nod";
import { cn } from "@/lib/cn";

/*
 * Waiting in place: nothing under 300 ms, one ring in the accent up to two seconds, then a skeleton shaped like the
 * content. Never a spinner or three dots, and never the whole screen for a single save.
 */
export function Loader({ label, className }: { label?: string; className?: string }) {
  return (
    <div className={cn("flex flex-1 items-center justify-center py-12", className)}>
      <NodRing size="lg" label={label} />
    </div>
  );
}

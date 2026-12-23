"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";

/**
 * Several picked values in one field: **as many names as fit, then "+N"** ("Design, Sales +1"). Names drop from the
 * end until they fit; one name still too long is cut with … and keeps its "+N".
 */
export const FittedNames: React.FC<{
  labels: string[];
  /** Drawn in place of the names, one per label: status chips or tags. */
  chips?: React.ReactNode[];
  className?: string;
}> = ({ labels, chips, className }) => {
  const t = useTranslations("common");
  const namesRef = React.useRef<HTMLSpanElement>(null);
  const boxRef = React.useRef<HTMLSpanElement>(null);
  const key = labels.join("\u0001");
  const [count, setCount] = React.useState(labels.length);

  React.useLayoutEffect(() => setCount(labels.length), [key, labels.length]);

  // One fewer until the names fit (or one is left, which then truncates).
  React.useLayoutEffect(() => {
    const el = namesRef.current;
    if (el && count > 1 && el.scrollWidth > el.clientWidth) setCount((c) => c - 1);
  }, [count, key]);

  // A wider or narrower field starts the count over.
  React.useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let width = el.clientWidth;
    const observer = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      setCount(labels.length);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [key, labels.length]);

  const rest = labels.length - count;
  return (
    <span ref={boxRef} className={cn("flex min-w-0 items-center gap-1 whitespace-nowrap", className)}>
      <span ref={namesRef} className={cn("min-w-0", chips ? "flex items-center gap-1 overflow-hidden" : "truncate")}>
        {chips
          ? chips.slice(0, count).map((chip, i) => <React.Fragment key={labels[i]}>{chip}</React.Fragment>)
          : labels.slice(0, count).join(", ")}
      </span>
      {rest > 0 ? <span className="shrink-0 text-tertiary">{t("values.moreCount", { count: rest })}</span> : null}
    </span>
  );
};

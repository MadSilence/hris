"use client";

import * as React from "react";
import { Button } from "@/components/desact/button";

/** A long list's foot: the next part loads as it comes into view, or on a press. */
export const LoadMore: React.FC<{ label: string; busy: boolean; onReach: () => void }> = ({ label, busy, onReach }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && !busy && onReach());
    observer.observe(el);
    return () => observer.disconnect();
  }, [onReach, busy]);
  return (
    <div ref={ref} className="flex justify-center py-3">
      <Button type="button" variant="ghost" size="sm" loading={busy} onClick={onReach}>
        {label}
      </Button>
    </div>
  );
};

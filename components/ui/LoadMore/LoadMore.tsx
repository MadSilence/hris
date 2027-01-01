"use client";

import * as React from "react";
import { Button } from "@/components/desact/button";
import { useReachedEnd } from "@/components/hooks/useReachedEnd";

/** A long list's foot, shown while there is more: the next part loads as it comes into view, or on a press. */
export const LoadMore: React.FC<{ label: string; busy: boolean; onReach: () => unknown }> = ({ label, busy, onReach }) => {
  const end = useReachedEnd({ hasMore: true, busy, onReach });
  return (
    <div ref={end} className="flex justify-center py-3">
      <Button type="button" variant="ghost" size="sm" loading={busy} onClick={() => void onReach()}>
        {label}
      </Button>
    </div>
  );
};

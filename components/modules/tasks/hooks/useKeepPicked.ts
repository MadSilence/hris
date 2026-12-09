"use client";

import React from "react";
import type { TaskPersonFacet } from "@/models/lifecycle";

/**
 * The people a filter lists, keeping the picked one (with 0) after the board stops listing them — the server names
 * only people with something left. Kept until the filter is cleared or another person is picked.
 */
export function useKeepPicked(people: TaskPersonFacet[] | undefined, value: string | null): TaskPersonFacet[] {
  const remembered = React.useRef<TaskPersonFacet | null>(null);
  const found = value ? people?.find((p) => p.id === value) : undefined;
  if (found) remembered.current = found;
  if (!value) remembered.current = null;
  const kept = value && !found && remembered.current?.id === value ? remembered.current : null;
  return React.useMemo(() => {
    const list = people ?? [];
    return kept ? [...list, { ...kept, count: 0 }] : list;
  }, [people, kept]);
}

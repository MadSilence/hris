"use client";

import React from "react";
import type { TaskPersonFacet } from "@/models/lifecycle";

/**
 * The people a filter lists, keeping the one picked even after the board stops listing them. The server names only
 * people with something left, so marking the picked person's last task done took them out of the list: the pill read
 * "Assignee:" with no name and Coming up lost "Nothing coming up for {name}." (TI05; walk 2026-12-02). The picked
 * person stays, with 0, until the filter is cleared or another person picked.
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

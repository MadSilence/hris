"use client";

import { useMemo } from "react";
import { useMyDetailsRequests } from "@/components/modules/profileChanges";
import type { AskedDetail } from "@/models/profileChanges";

/** Everything the reader was asked for and has not given yet, over all the requests, by the nearest due day. */
export const useOwedDetails = (enabled: boolean): { fields: AskedDetail[]; dueDate: string | null } | null => {
  const { data } = useMyDetailsRequests(enabled);
  return useMemo(() => {
    const open = (data ?? []).map((one) => ({ ...one, fields: one.fields.filter((f) => !f.filled) })).filter((one) => one.fields.length > 0);
    if (open.length === 0) return null;
    const fields = new Map(open.flatMap((one) => one.fields).map((f) => [f.field, f]));
    return { fields: [...fields.values()], dueDate: open.flatMap((one) => one.dueDate ?? []).sort()[0] ?? null };
  }, [data]);
};

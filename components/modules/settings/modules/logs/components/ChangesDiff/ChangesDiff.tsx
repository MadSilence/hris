"use client";

import * as React from "react";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { useKeptValue } from "@/components/modules/settings/modules/logs/utils/erasedValue";
import type { ActivityLogChange } from "@/models/activityLog";

/**
 * What a line says changed, field by field. A value missing on one side is a real answer (added, or cleared) and
 * renders as an em dash, so it cannot be confused with an empty cell.
 */
export const ChangesDiff: React.FC<{ changes: ActivityLogChange[] }> = ({ changes }) => {
  const kept = useKeptValue();
  if (changes.length === 0) return null;

  return (
    <dl className="grid grid-cols-[minmax(8rem,auto)_1fr] gap-x-4 gap-y-1 text-body">
      {changes.map(({ field, before, after }, index) => (
        <React.Fragment key={`${field}-${index}`}>
          <dt className="truncate font-medium text-tertiary">{humanise(field)}</dt>
          <dd className="flex min-w-0 flex-wrap items-center gap-2">
            <Value value={kept(before)} muted/>
            <Icon icon={ArrowRight02Icon} size="sm" className="size-3.5 text-tertiary" />
            <Value value={kept(after)}/>
          </dd>
        </React.Fragment>
      ))}
    </dl>
  );
};

const Value: React.FC<{ value: string | null; muted?: boolean }> = ({ value, muted }) => {
  const text = value || "—";

  return (
    <span
      className={[
        "max-w-full truncate rounded-control px-1.5 py-0.5",
        muted ? "bg-mist text-tertiary line-through decoration-tertiary/40" : "bg-mist/60 text-primary",
      ].join(" ")}
      title={text}
    >
      {text}
    </span>
  );
};

/** `leadId` → `Lead id`: the cheap half of making developer-written keys readable. */
const humanise = (field: string): string => {
  const spaced = field
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_.]/g, " ")
    .toLowerCase()
    .trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
};

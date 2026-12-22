"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

/**
 * One renderer for every entity's `{ field: { old, new } }` diff. A value missing on one side is a real answer
 * (added, or cleared) and renders as an em dash, so it cannot be confused with an empty cell.
 */
export const ChangesDiff: React.FC<{ changes: Record<string, unknown> }> = ({ changes }) => {
  const entries = Object.entries(changes);
  if (entries.length === 0) return null;

  return (
    <dl className="grid grid-cols-[minmax(8rem,auto)_1fr] gap-x-4 gap-y-1 text-body">
      {entries.map(([field, value]) => {
        const pair = (value ?? {}) as { old?: unknown; new?: unknown };
        return (
          <React.Fragment key={field}>
            <dt className="truncate font-medium text-tertiary">{humanise(field)}</dt>
            <dd className="flex min-w-0 flex-wrap items-center gap-2">
              <Value value={pair.old} muted/>
              <Icon icon={ArrowRight02Icon} size="sm" className="size-3.5 text-tertiary" />
              <Value value={pair.new}/>
            </dd>
          </React.Fragment>
        );
      })}
    </dl>
  );
};

/** The fields of a line about an erased person: their names stay, their values are gone. */
export const ErasedValues: React.FC<{ fields: string[] }> = ({ fields }) => {
  const t = useTranslations("settings.logs.detail");
  return (
    <div className="space-y-1 text-body">
      {fields.length > 0 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 font-medium text-tertiary">
          {fields.map((field) => <li key={field}>{humanise(field)}</li>)}
        </ul>
      )}
      <p className="text-secondary">{t("valuesErased")}</p>
    </div>
  );
};

const Value: React.FC<{ value: unknown; muted?: boolean }> = ({ value, muted }) => {
  const empty = value === null || value === undefined || value === "";
  const text = empty ? "—" : typeof value === "object" ? JSON.stringify(value) : String(value);

  return (
    <span
      className={[
        "max-w-full truncate rounded-control px-1.5 py-0.5",
        muted ? "bg-mist text-tertiary line-through decoration-tertiary/40" : "bg-mist/60 text-primary",
        empty ? "" : "",
      ]
        .filter(Boolean)
        .join(" ")}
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

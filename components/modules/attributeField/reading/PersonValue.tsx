"use client";

import * as React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { TruncatedText } from "@/components/ui/DataTable";
import { PersonName } from "@/components/ui/PersonName";
import { cn } from "@/lib/cn";
import type { PersonRefDTO } from "@/models/user/fields";
import { initialsOf } from "@/models/user/personName";

/** A face: the photo, or the initials on the name's tag colour. 28 in Name, 20 in Manager. */
export const PersonAvatar: React.FC<{ name: string; avatarUrl?: string | null; size: "row" | "ref" }> = ({
  name,
  avatarUrl,
  size,
}) => (
  <Avatar className={size === "row" ? "size-7" : "size-5"}>
    {avatarUrl ? <AvatarImage src={avatarUrl} alt={name} /> : null}
    <AvatarFallback name={name}>{initialsOf(name)}</AvatarFallback>
  </Avatar>
);

/** "—" in tertiary: a cell with nothing in it, said rather than left blank (Manager). */
const Nobody: React.FC = () => <span className="text-tertiary">—</span>;

/** One line in a cell: cut with …, whole in a tooltip. */
export const CellText: React.FC<{ value?: string | null; dim?: boolean }> = ({ value, dim }) =>
  value ? <TruncatedText text={value} className={cn("block", dim && "text-tertiary")} /> : null;

/** A person in a cell — the Manager column and a PERSON attribute: avatar and full name. */
export const PersonValue: React.FC<{ value?: PersonRefDTO | null; raw?: unknown }> = ({ value, raw }) => {
  if (value) {
    return (
      <span className="flex min-w-0 items-center gap-2">
        <PersonAvatar name={value.name} avatarUrl={value.avatarUrl} size="ref" />
        <PersonName id={value.id} className="min-w-0">
          <TruncatedText text={value.name} />
        </PersonName>
      </span>
    );
  }
  // A value the backend could not resolve — a deleted user, free text typed before the attribute validated its input.
  const fallback = raw == null ? null : typeof raw === "object" ? JSON.stringify(raw) : String(raw);
  return fallback ? <CellText value={fallback} dim /> : <Nobody />;
};

/** The resolved shape the backend sends for a PERSON attribute, or null if it is still raw. */
export function asPersonRef(value: unknown): PersonRefDTO | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const candidate = value as { id?: unknown; name?: unknown; avatarUrl?: unknown };
  if (typeof candidate.id !== "string" || typeof candidate.name !== "string") return null;
  return {
    id: candidate.id,
    name: candidate.name,
    avatarUrl: typeof candidate.avatarUrl === "string" ? candidate.avatarUrl : null,
  };
}

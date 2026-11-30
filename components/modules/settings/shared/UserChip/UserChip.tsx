"use client";

import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { cn } from "@/lib/cn";
import { TruncatedText } from "@/components/ui/DataTable";

export interface UserChipProps {
  id?: string | null;
  name: string;
  avatarUrl?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  className?: string;
}

function getInitials(props: {
  name: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
}): string {
  const a = (props.firstName ?? "").trim();
  const b = (props.lastName ?? "").trim();
  const fromParts = (a ? a[0] : "") + (b ? b[0] : "");
  if (fromParts) return fromParts.toUpperCase();

  const source = (props.name || props.email || "").trim();
  const words = source.split(/\s+/).filter(Boolean);
  const fromName = words.length >= 2 ? words[0][0] + words[1][0] : source.slice(0, 2);
  return (fromName || "—").toUpperCase();
}

export default function UserChip({
  id,
  name,
  avatarUrl,
  firstName,
  lastName,
  email,
  className,
}: UserChipProps) {
  const initials = getInitials({ name, firstName, lastName, email });

  const inner = (
    <>
      <Avatar className="h-6 w-6 shrink-0">
        {avatarUrl ? <AvatarImage src={avatarUrl} alt={name}/> : null}
        <AvatarFallback name={name || [firstName, lastName].filter(Boolean).join(" ") || email}>{initials}</AvatarFallback>
      </Avatar>
      {/* Cut with … only when there is no room, and then whole in a light tooltip (QA23). */}
      <TruncatedText text={name} className="text-body font-medium text-primary" />
    </>
  );

  // The hover pill reaches 6 past each side without moving the content — drawn by `::before`, not by negative margins:
  // `-mx-1.5 px-1.5` inside a shrinking flex item cut every name 12 px short even with room (QA3).
  const base = "relative isolate inline-flex max-w-full items-center gap-2 py-1";
  const pill =
    "before:pointer-events-none before:absolute before:inset-y-0 before:-inset-x-1.5 before:-z-10 before:rounded-control before:transition-colors before:content-['']";

  if (!id) {
    return <span className={cn(base, className)}>{inner}</span>;
  }

  return (
    <Link
      href={`/organization/people/${id}/personal`}
      className={cn(base, pill, "no-underline hover:before:bg-card hover:before:shadow-card", className)}
      onClick={(e) => e.stopPropagation()}
    >
      {inner}
    </Link>
  );
}

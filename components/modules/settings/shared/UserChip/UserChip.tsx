"use client";

import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { cn } from "@/lib/cn";
import { TruncatedText } from "@/components/ui/DataTable";
import { personHref } from "@/components/ui/PersonName";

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
      {/* Cut with … only when there is no room, and then whole in a light tooltip. */}
      <TruncatedText
        text={name}
        className="text-body font-medium text-primary transition-colors duration-(--duration-hover) group-hover/chip:text-accent-text group-focus-visible/chip:text-accent-text"
      />
    </>
  );

  const base = "group/chip inline-flex max-w-full items-center gap-2 py-1";

  if (!id) {
    return <span className={cn(base, className)}>{inner}</span>;
  }

  // Like every person's name: on hover only the name takes the accent's text shade, the avatar stays as it is.
  return (
    <Link
      href={personHref(id)}
      className={cn(base, "no-underline focus-visible:outline-none", className)}
      onClick={(e) => e.stopPropagation()}
    >
      {inner}
    </Link>
  );
}

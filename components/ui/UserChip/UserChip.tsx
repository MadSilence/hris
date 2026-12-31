"use client";

import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { cn } from "@/lib/cn";
import { TruncatedText } from "@/components/ui/DataTable";
import { personHref } from "@/components/ui/PersonName";
import { initialsOf } from "@/models/user/personName";

export interface UserChipProps {
  id?: string | null;
  name: string;
  avatarUrl?: string | null;
  className?: string;
  /** The name a table's row is read by, in its first column. */
  leading?: boolean;
  /** One size up, where the row has room. */
  large?: boolean;
}

export default function UserChip({
  id,
  name,
  avatarUrl,
  className,
  leading = false,
  large = false,
}: UserChipProps) {
  const inner = (
    <>
      <Avatar className="h-6 w-6 shrink-0">
        {avatarUrl ? <AvatarImage src={avatarUrl} alt={name}/> : null}
        <AvatarFallback name={name}>{initialsOf(name)}</AvatarFallback>
      </Avatar>
      {/* Cut with … only when there is no room, and then whole in a light tooltip. */}
      <TruncatedText
        text={name}
        className={cn(
          large ? "text-record" : "text-body",
          "text-primary transition-colors duration-(--duration-hover) group-hover/chip:text-accent-text group-focus-visible/chip:text-accent-text",
          leading ? "font-semibold" : "font-medium",
        )}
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

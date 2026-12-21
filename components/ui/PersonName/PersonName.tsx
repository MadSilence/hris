"use client";

import Link from "next/link";
import React from "react";

import { cn } from "@/lib/cn";

/** A person's profile — the page every person shown anywhere opens. */
export const personHref = (id: string): string => `/organization/people/${encodeURIComponent(id)}/personal`;

type Props = {
  /** The person's id; without one the name is plain text. */
  id?: string | null;
  /** The name as words; `children` replaces it when the name needs its own drawing (cut with …, bold). */
  name?: React.ReactNode;
  children?: React.ReactNode;
  /** False where the reader may not open this person — the name stays plain text. */
  linked?: boolean;
  className?: string;
  title?: string;
};

/**
 * A person's name that opens their profile. On hover only the name takes the accent's text shade — no underline, no
 * background, the avatar beside it unchanged. Never put it inside something that is itself a link or a button: a
 * link cannot nest, so a clickable row, a menu item or a picker option draws the plain name.
 */
export function PersonName({ id, name, children, linked = true, className, title }: Props) {
  const content = children ?? name;
  if (!id || !linked) {
    return (
      <span className={className} title={title}>
        {content}
      </span>
    );
  }
  return (
    <Link
      href={personHref(id)}
      title={title}
      className={cn(
        "cursor-pointer no-underline transition-colors duration-(--duration-hover) hover:text-accent-text focus-visible:text-accent-text focus-visible:outline-none",
        className,
      )}
      // A row that opens something of its own must not also fire under the name.
      onClick={(e) => e.stopPropagation()}
    >
      {content}
    </Link>
  );
}

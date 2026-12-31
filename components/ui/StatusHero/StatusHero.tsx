"use client";

import type { ReactNode } from "react";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { cn } from "@/lib/cn";

/**
 * The top block of a status page: a tile on the left, a title and one line, the actions on the right. Its fill is the
 * state — neutral when nothing needs doing, accent when it is time to act or something is booked, approved when
 * something was given. Never red or amber: a status page is not an alarm.
 */
export type StatusHeroTone = "neutral" | "accent" | "approved";

const FILL: Record<StatusHeroTone, string> = {
  neutral: "bg-subtle",
  accent: "bg-accent-subtle",
  approved: "bg-status-approved-bg",
};

const INK: Record<StatusHeroTone, string> = {
  neutral: "text-primary",
  accent: "text-accent-text",
  approved: "text-status-approved-text",
};

export function StatusHero({
  tone,
  media,
  eyebrow,
  title,
  line,
  extra,
  actions,
  className,
}: {
  tone: StatusHeroTone;
  /** A `StatusHeroTile`, `StatusHeroIconTile`, `StatusHeroDateTile` or `StatusHeroAvatar`. */
  media: ReactNode;
  eyebrow?: { icon: IconSvgElement; text: string };
  title: ReactNode;
  line?: ReactNode;
  /** Below the line — a quoted note. */
  extra?: ReactNode;
  /** Stacked on the right. */
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <section data-slot="status-hero" data-tone={tone} className={cn("flex items-center gap-6 rounded-panel p-7", FILL[tone], className)}>
      <div className="shrink-0">{media}</div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        {eyebrow && (
          <span className={cn("flex items-center gap-1.5 text-label font-semibold", INK[tone])}>
            <Icon icon={eyebrow.icon} size="sm" className="shrink-0" />
            {eyebrow.text}
          </span>
        )}
        <h2 className="font-heading text-panel-title text-primary">{title}</h2>
        {line && <p className="text-status-line text-secondary">{line}</p>}
        {extra && <div className="mt-2.5">{extra}</div>}
      </div>
      {actions && <div className="flex shrink-0 flex-col items-center gap-2">{actions}</div>}
    </section>
  );
}

/** A number and its word on a white tile — "5 / days left", "+14 / days". */
export function StatusHeroTile({ value, label, tone }: { value: string; label: string; tone: StatusHeroTone }) {
  return (
    <div className="flex size-24 flex-col items-center justify-center rounded-card bg-card shadow-raised">
      <span
        className={cn(
          "font-heading text-status-tile tabular-nums",
          tone === "approved" ? "text-status-approved-text" : tone === "accent" ? "text-accent-text" : "text-primary",
        )}
      >
        {value}
      </span>
      <span className="text-label text-secondary">{label}</span>
    </div>
  );
}

/** An icon on a white tile, where there is no number to show. */
export function StatusHeroIconTile({ icon }: { icon: IconSvgElement }) {
  return (
    <div className="flex size-24 items-center justify-center rounded-card bg-card shadow-raised">
      <Icon icon={icon} className="size-8 text-accent-text" />
    </div>
  );
}

/** A day on a white tile — "DEC / 14 / Mon · 14:30". */
export function StatusHeroDateTile({ month, day, caption }: { month: string; day: string; caption: string }) {
  return (
    <div className="flex size-24 flex-col items-center justify-center rounded-card bg-card shadow-raised">
      <span className="text-hint font-semibold text-accent-text">{month}</span>
      <span className="font-heading text-status-tile tabular-nums text-primary">{day}</span>
      <span className="text-hint font-medium text-tertiary tabular-nums">{caption}</span>
    </div>
  );
}

/** A person, with a small badge saying what they have — a note, a booked call. */
export function StatusHeroAvatar({
  name,
  initials,
  avatarUrl,
  badge,
}: {
  name: string;
  initials: string;
  avatarUrl?: string | null;
  badge: IconSvgElement;
}) {
  return (
    <div className="relative size-18">
      <Avatar className="size-18">
        {avatarUrl && <AvatarImage src={avatarUrl} alt="" />}
        <AvatarFallback name={name}>{initials}</AvatarFallback>
      </Avatar>
      <span className="absolute -right-1 -bottom-1 flex size-6.5 items-center justify-center rounded-pill bg-card text-accent-text shadow-raised">
        <Icon icon={badge} size="sm" />
      </span>
    </div>
  );
}

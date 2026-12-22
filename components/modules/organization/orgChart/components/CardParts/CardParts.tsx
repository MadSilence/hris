"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon, ArrowUp01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

/** How a card on the chart is drawn right now. */
export type CardLook = "default" | "picked" | "lit" | "target" | "ghost" | "dragging";

/** The card's frame: 16 radius, level 1; picked glows in the accent; a drop target and a ghost are dashed. */
export function cardFrame(look: CardLook, interactive: boolean) {
  return cn(
    "relative box-border flex h-full w-full flex-col rounded-card bg-card text-left",
    look === "default" && "gap-2 border border-divider p-4 shadow-raised",
    look === "default" && interactive && "hover:border-field hover:shadow-popover",
    look === "picked" && "gap-3 border-[1.5px] border-accent p-[15.5px] shadow-picked",
    look === "lit" && "gap-2 border-2 border-accent p-[15px] shadow-raised",
    look === "lit" && interactive && "hover:shadow-popover",
    look === "target" && "gap-2 border-[1.5px] border-dashed border-accent-ring bg-accent-subtle p-[15.5px]",
    look === "ghost" && "border-[1.5px] border-dashed border-strong bg-transparent",
    look === "dragging" && "rotate-[-1.5deg] gap-2 border border-divider p-4 shadow-drag",
  );
}

export function PersonFace({
  name,
  avatarUrl,
  className,
}: {
  name: string;
  avatarUrl: string | null | undefined;
  className: string;
}) {
  return (
    <Avatar className={cn("flex-none", className)}>
      {avatarUrl ? <AvatarImage src={avatarUrl} alt="" /> : null}
      <AvatarFallback name={name}>{initialsOf(name)}</AvatarFallback>
    </Avatar>
  );
}

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] ?? "?").slice(0, 2);
  return letters.toUpperCase();
}

/** The pill on a card's bottom edge: the count and a chevron while folded, the chevron up while open. */
export function FoldPill({ count, folded, onToggle }: { count: number; folded: boolean; onToggle: () => void }) {
  const t = useTranslations("organization");
  const label = folded ? t("orgChart.node.expand", { count }) : t("orgChart.node.collapse");
  return (
    <button
      type="button"
      data-canvas-control
      aria-label={label}
      aria-expanded={!folded}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      className={cn(
        "absolute -bottom-3 left-1/2 z-10 flex h-6 min-w-6 -translate-x-1/2 items-center justify-center gap-0.5 rounded-pill border border-strong bg-card text-hint font-semibold text-secondary shadow-card hover:text-primary",
        folded ? "px-2" : "px-1",
      )}
    >
      {folded ? <span className="tabular-nums">{count}</span> : null}
      <Icon icon={folded ? ArrowDown01Icon : ArrowUp01Icon} size="sm" className="size-3.5" />
    </button>
  );
}

/** One line of the picked card: icon · label 88 wide · value. */
export function DetailRow({ icon, label, children }: { icon: IconSvgElement; label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-8 items-center gap-2.5 text-body text-primary">
      <Icon icon={icon} size="sm" className="flex-none text-tertiary" />
      <span className="w-22 flex-none text-secondary">{label}</span>
      <span className="flex min-w-0 flex-1 items-center gap-2 whitespace-nowrap">{children}</span>
    </div>
  );
}

export function CloseButton({ onClick }: { onClick: () => void }) {
  const t = useTranslations("organization");
  return (
    <button
      type="button"
      data-canvas-control
      aria-label={t("orgChart.card.close")}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className="absolute top-2.5 right-2.5 flex size-8 items-center justify-center rounded-control text-tertiary hover:bg-mist hover:text-secondary"
    >
      <Icon icon={Cancel01Icon} size="sm" />
    </button>
  );
}

export function YouTag({ className }: { className?: string }) {
  const t = useTranslations("organization");
  return (
    <span className={cn("rounded-pill bg-accent-subtle px-1.5 text-hint font-semibold text-accent-text", className)}>
      {t("orgChart.you")}
    </span>
  );
}

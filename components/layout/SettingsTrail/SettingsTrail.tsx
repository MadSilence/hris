"use client";

import { Fragment } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

export type SettingsTrailStep = { label: string; href: string };

type SettingsTrailProps = {
  /** The pages between Settings and this one, outermost first. */
  steps?: SettingsTrailStep[];
  /** This page; a page whose thing is not there has none, and the trail ends at its list. */
  current?: string;
  className?: string;
};

/** Where a settings page is: the whole path from Settings, every step but the last a link. */
export default function SettingsTrail({ steps = [], current, className }: SettingsTrailProps) {
  const t = useTranslations("navigation");
  const path = [{ label: t("menu.settings"), href: "/settings" }, ...steps];
  return (
    <nav aria-label={t("settingsMenu.trail")} className={cn("flex min-w-0 items-center gap-1.5 text-label", className)}>
      {path.map((step, index) => (
        <Fragment key={step.href}>
          <Link href={step.href} className="shrink-0 text-tertiary no-underline hover:text-primary hover:underline">
            {step.label}
          </Link>
          {(current !== undefined || index < path.length - 1) && (
            <Icon icon={ArrowRight01Icon} className="size-3.5 shrink-0 text-tertiary" aria-hidden />
          )}
        </Fragment>
      ))}
      {current !== undefined && <span aria-current="page" className="min-w-0 truncate text-secondary">{current}</span>}
    </nav>
  );
}

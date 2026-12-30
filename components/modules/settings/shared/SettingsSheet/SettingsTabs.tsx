"use client";

import Link from "next/link";
import { useDisplayLocale } from "@/lib/date";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

export type SettingsTab = { id: string; label: string; href: string; count?: number; icon?: IconSvgElement; hint?: { "data-hint": string } };

/** The parts of a settings page, each at its own address, under the title. */
export const SettingsTabs: React.FC<{ label: string; tabs: SettingsTab[]; current: string }> = ({ label, tabs, current }) => {
  const number = new Intl.NumberFormat(useDisplayLocale());
  return (
    <nav aria-label={label} className="flex items-center gap-1">
      {tabs.map((tab) => {
        const on = tab.id === current;
        return (
          <Link
            key={tab.id}
            {...tab.hint}
            href={tab.href}
            replace
            scroll={false}
            aria-current={on ? "page" : undefined}
            className={cn(
              "flex h-9 items-center gap-2 rounded-pill px-4 text-body font-medium no-underline outline-none focus-visible:shadow-focus",
              on ? "bg-accent-subtle text-accent-text" : "text-secondary hover:bg-subtle hover:text-primary",
            )}
          >
            {tab.icon && <Icon icon={tab.icon} size="sm" />}
            {tab.label}
            {tab.count !== undefined && <span className="font-normal text-tertiary tabular-nums">{number.format(tab.count)}</span>}
          </Link>
        );
      })}
    </nav>
  );
};

"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon, ArrowUp01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { whatsNew } from "@/components/modules/settings/config/whatsNew";
import { formatShortDate, useDateStyle, useDisplayLanguage } from "@/lib/date";
import { cn } from "@/lib/cn";

const SHOWN = 4;
const LINE = "absolute inset-x-0 top-[10px] h-px bg-linear-to-r from-accent-ring from-80% to-transparent";

/** What noddo has added lately: the newest in one line, the last four along a line of time when opened. */
export const WhatsNewBar: React.FC = () => {
  const t = useTranslations("settings");
  const language = useDisplayLanguage();
  const dateStyle = useDateStyle();
  const [open, setOpen] = React.useState(false);
  const listId = React.useId();
  const items = whatsNew.slice(0, SHOWN);
  const [latest] = items;
  if (!latest) return null;
  const day = (date: string) => formatShortDate(date, { weekday: true, language, dateStyle });

  return (
    <section aria-label={t("whatsNew.title")} className="mt-5 rounded-joiner-icon bg-accent-subtle px-6">
      <div className="flex h-[60px] items-center gap-3.5">
        <span aria-hidden className="size-3 shrink-0 rounded-pill border-3 border-accent" />
        <h2 className="shrink-0 text-account-section text-primary">{t("whatsNew.title")}</h2>
        <p className="min-w-0 flex-1 truncate text-record text-tertiary">
          {!open &&
            t.rich("whatsNew.latest", {
              name: (chunks) => <span className="text-secondary">{chunks}</span>,
              title: t(`whatsNew.items.${latest.key}.title`),
              date: day(latest.date),
            })}
        </p>
        {items.length > 1 && (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={listId}
            onClick={() => setOpen((was) => !was)}
            className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-control text-body font-medium text-accent-text outline-none focus-visible:shadow-focus"
          >
            {open ? t("whatsNew.hide") : t("whatsNew.more", { count: items.length - 1 })}
            <Icon icon={open ? ArrowUp01Icon : ArrowDown01Icon} size="sm" />
          </button>
        )}
      </div>
      {open && (
        <div className="relative">
          {/* One line through every dot; where the items stack, each has its own. */}
          <span aria-hidden className={cn(LINE, "hidden @min-[760px]/page:block")} />
          <ol id={listId} className="grid grid-cols-1 gap-x-8 gap-y-5 pb-[26px] @min-[760px]/page:grid-cols-4">
            {items.map((item, index) => (
              <li key={item.key} className="relative pt-8">
                <span aria-hidden className={cn(LINE, "@min-[760px]/page:hidden")} />
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-1.5 left-0 size-[9px] rounded-pill border-2",
                    index === 0 ? "border-accent bg-accent" : "border-accent-ring bg-accent-subtle",
                  )}
                />
                <time dateTime={item.date} className="block text-hint text-tertiary">{day(item.date)}</time>
                <h3 className="mt-0.5 text-card-title text-primary">{t(`whatsNew.items.${item.key}.title`)}</h3>
                <p className="mt-1 text-body text-secondary">{t(`whatsNew.items.${item.key}.text`)}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
};

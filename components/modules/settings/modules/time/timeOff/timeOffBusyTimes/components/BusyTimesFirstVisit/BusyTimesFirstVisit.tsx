"use client";

import type { FC, ReactNode } from "react";
import { useTranslations } from "next-intl";
import { AiMagicIcon, AirplaneTakeOff01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { useAssistantShown } from "@/components/modules/assistant";
import { useAssistant } from "@/components/providers/AssistantContext";
import { useShortDates } from "@/lib/date";
import { cn } from "@/lib/cn";
import type { BusyTimeKind } from "../BusyTimeDialog/busyTimeForm";

/** The last four weeks of a December, its last four days closed: a picture, not a calendar. */
const DAYS = Array.from({ length: 28 }, (_, i) => i + 4);
const CLOSED_FROM = 28;
const EXAMPLE_YEAR = 2027;
const AT_WORK = ["JK", "LN", "MS", "OL"];

/**
 * Shown until the first busy time is added. Centred on the page, not on what the title and the tabs leave of it: the
 * block reaches up under them (156 px), and its upper spacer never lets the content climb onto them.
 */
export const BusyTimesFirstVisit: FC<{ onPick: (kind: BusyTimeKind) => void }> = ({ onPick }) => {
  const t = useTranslations("timeOff.busyTimes.first");
  const dates = useShortDates();
  const { ask } = useAssistant();
  const assistant = useAssistantShown();
  return (
    <div className="pointer-events-none -mt-[156px] flex flex-1 flex-col items-center *:pointer-events-auto">
      <div aria-hidden className="pointer-events-none! min-h-[180px] flex-1" />
      <h2 className="text-center font-heading text-form-title text-primary">{t("title")}</h2>
      <p className="mt-2 mb-7 text-center text-record text-secondary">{t("text")}</p>
      <div className="grid w-full max-w-[760px] grid-cols-1 gap-5 @min-[640px]/page:grid-cols-2">
        <PictureCard
          title={t("closeTitle")}
          text={t("closeText")}
          button={t("closeButton")}
          onPick={() => onPick("NOBODY")}
          caption={t("closedDays", {
            days: dates.range(`${EXAMPLE_YEAR}-12-28`, `${EXAMPLE_YEAR}-12-31`, { hideYear: true }),
          })}
        >
          <span className="grid grid-cols-7 gap-1">
            {DAYS.map((day) => (
              <span
                key={day}
                className={cn(
                  "flex size-[22px] items-center justify-center rounded-tag text-micro font-medium",
                  day >= CLOSED_FROM ? "bg-accent text-on-accent" : "bg-card text-tertiary",
                )}
              >
                {day}
              </span>
            ))}
          </span>
        </PictureCard>
        <PictureCard
          title={t("limitTitle")}
          text={t("limitText")}
          button={t("limitButton")}
          onPick={() => onPick("FEW")}
          caption={t("awayOf", { away: 2, all: 6 })}
        >
          <span className="flex gap-1.5">
            {[0, 1].map((away) => (
              <span key={away} className="flex size-[30px] items-center justify-center rounded-pill border border-dashed border-strong text-tertiary">
                <Icon icon={AirplaneTakeOff01Icon} size="sm" className="size-3.5" />
              </span>
            ))}
            {AT_WORK.map((initials) => (
              <span
                key={initials}
                className="flex size-[30px] items-center justify-center rounded-pill bg-card text-avatar-xs font-semibold text-accent-text shadow-raised"
              >
                {initials}
              </span>
            ))}
          </span>
        </PictureCard>
      </div>
      {assistant && (
        <Button type="button" variant="link" className="mt-5 text-accent-text" onClick={() => ask(t("askText"))}>
          <Icon icon={AiMagicIcon} size="sm" />
          {t("ask")}
        </Button>
      )}
      <div aria-hidden className="pointer-events-none! flex-1" />
    </div>
  );
};

/** What it does as a small picture, then its name and its button. */
const PictureCard: FC<{
  title: string;
  text: string;
  button: string;
  caption: string;
  onPick: () => void;
  children: ReactNode;
}> = ({ title, text, button, caption, onPick, children }) => (
  <section className="overflow-hidden rounded-panel border border-divider bg-card shadow-raised">
    <div aria-hidden className="flex h-[170px] flex-col items-center justify-center gap-2.5 bg-mist">
      {children}
      <span className="text-hint font-medium text-secondary">{caption}</span>
    </div>
    <div className="flex flex-col items-start p-5 pt-[18px]">
      <h3 className="text-section-title text-primary">{title}</h3>
      <p className="mt-1 mb-4 text-body text-secondary">{text}</p>
      <Button type="button" variant="secondary" glyph="add" onClick={onPick}>{button}</Button>
    </div>
  </section>
);

"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import { DashboardSquare01Icon, Globe02Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { EmptyState } from "@/components/feedback/EmptyState";
import { useLeaveLawCountries } from "@/components/modules/settings/modules/time/timeOff/leaveLaw/hooks";

export type StartFrom = "law" | "template" | "scratch";

const CARDS = [
  { from: "law", icon: Globe02Icon },
  { from: "template", icon: DashboardSquare01Icon },
  { from: "scratch", icon: PlusSignIcon },
] as const;

/** No policy at all yet: the ways to start. A country's law is one of them only once there is a country to pick. */
export const StartCards: FC<{ onStart: (from: StartFrom) => void }> = ({ onStart }) => {
  const t = useTranslations("timeOff.start");
  const { data: countries } = useLeaveLawCountries(true);
  return (
    <EmptyState
      scene="time-off"
      title={t("title")}
      description={t("text")}
      action={
        <ul className="flex flex-wrap justify-center gap-4 text-left">
          {CARDS.filter(({ from }) => from !== "law" || (countries?.length ?? 0) > 0).map(({ from, icon }) => (
            <li key={from} className="relative flex w-62 flex-col rounded-panel border border-divider bg-card p-5 shadow-card hover:border-accent">
              <span aria-hidden className="grid size-10 place-items-center rounded-pill bg-accent-subtle text-accent-text">
                <Icon icon={icon} size="md" />
              </span>
              <button
                type="button"
                onClick={() => onStart(from)}
                className="mt-2.5 text-left text-record font-semibold text-primary outline-none after:absolute after:inset-0 after:rounded-panel focus-visible:after:shadow-focus"
              >
                {t(`${from}.title`)}
              </button>
              <span className="mt-1.5 text-label font-normal text-secondary">{t(`${from}.text`)}</span>
            </li>
          ))}
        </ul>
      }
    />
  );
};

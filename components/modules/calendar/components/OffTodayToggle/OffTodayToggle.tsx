"use client";

import { FC } from "react";
import { useTranslations } from "next-intl";
import { Calendar03Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { useHint } from "@/components/modules/hints";

type Props = {
  /** The people off today within the current view; undefined while it is being counted. */
  count: number | undefined;
  on: boolean;
  onChange: (on: boolean) => void;
};

/**
 * "{n} people off today" at the end of the views row: a quiet link that narrows the board to who is off, and a pill
 * with a clear button while it does. Nobody off, nothing shown — unless it is on, so the reader can always switch it
 * off again.
 */
export const OffTodayToggle: FC<Props> = ({ count, on, onChange }) => {
  const t = useTranslations("calendar");
  const hint = useHint("off-today", !on && Boolean(count));
  if (!on && !count) return null;
  const label = t("views.offToday", { count: count ?? 0 });

  if (!on) {
    return (
      <button
        type="button"
        {...hint}
        aria-pressed={false}
        onClick={() => onChange(true)}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-control text-label font-medium whitespace-nowrap text-accent-text outline-none hover:underline focus-visible:shadow-focus"
      >
        <Icon icon={Calendar03Icon} size="sm" className="size-3.5" />
        {label}
      </button>
    );
  }

  return (
    <span className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-pill bg-accent-subtle pr-2 pl-3 text-label font-medium whitespace-nowrap text-accent-text">
      <button
        type="button"
        aria-pressed
        onClick={() => onChange(false)}
        className="inline-flex items-center gap-1.5 rounded-control outline-none focus-visible:shadow-focus"
      >
        <Icon icon={Calendar03Icon} size="sm" className="size-3.5" />
        {label}
      </button>
      <button
        type="button"
        aria-label={t("views.showEveryone")}
        onClick={() => onChange(false)}
        className="inline-flex rounded-control outline-none focus-visible:shadow-focus"
      >
        <Icon icon={Cancel01Icon} size="sm" className="size-3.5" />
      </button>
    </span>
  );
};

"use client";

import { useLayoutEffect, useRef, useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { InformationCircleIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { cn } from "@/lib/cn";

type Variant = "hours" | "missing";

const KEYS = {
  hours: [
    { key: "logged", look: "att-logged" },
    { key: "overtime", look: "att-over" },
    { key: "noHours", look: "att-missing" },
    { key: "timeOff", look: "border border-field bg-card" },
    { key: "dayOff", look: "bg-subtle" },
    { key: "today", look: "att-today" },
  ],
  // The Missing hours tab greys what was logged and fills what is owed, so the owed square leads.
  missing: [
    { key: "noHours", look: "att-missing-filled" },
    { key: "logged", look: "bg-mist" },
    { key: "timeOff", look: "border border-field bg-card" },
    { key: "dayOff", look: "bg-subtle" },
    { key: "today", look: "att-today" },
  ],
} as const;

/** The legend stands in its row only whole: a legend wrapped onto a second line pushes the table down. */
export const legendFits = (needed: number, room: number): boolean => needed <= room;

const LegendLine: FC<{ variant: Variant }> = ({ variant }) => {
  const t = useTranslations("attendance");
  return (
    <ul className="flex items-center gap-x-5 whitespace-nowrap text-label font-normal text-secondary">
      {KEYS[variant].map(({ key, look }) => (
        <li key={key} className="flex items-center gap-1.5">
          <span className={cn("block size-3 rounded-glyph", look)} aria-hidden />
          {t(`legend.${key}`)}
        </li>
      ))}
    </ul>
  );
};

/**
 * What the squares mean, in the order a reader meets them. A weekend and a holiday are one grey day off. It takes the
 * room it is given in the tabs row: on one line when it fits, behind an (i) when it does not.
 */
export const AttendanceLegend: FC<{ variant?: Variant }> = ({ variant = "hours" }) => {
  const t = useTranslations("attendance");
  const boxRef = useRef<HTMLDivElement | null>(null);
  const measureRef = useRef<HTMLDivElement | null>(null);
  const [fits, setFits] = useState(true);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const measure = measureRef.current;
    if (!box || !measure) return;
    const compute = () => setFits(legendFits(measure.scrollWidth, box.clientWidth));
    compute();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(compute);
    observer.observe(box);
    return () => observer.disconnect();
  }, [variant]);

  return (
    <div ref={boxRef} className="relative flex min-w-0 flex-1 items-center justify-end overflow-hidden">
      {/* The measuring copy: the whole line, unseen. */}
      <div ref={measureRef} aria-hidden className="pointer-events-none invisible absolute right-0 w-max">
        <LegendLine variant={variant} />
      </div>
      {fits ? (
        <LegendLine variant={variant} />
      ) : (
        <Popover>
          <PopoverTrigger asChild>
            <Button type="button" variant="ghost" size="icon-sm" className="text-tertiary" aria-label={t("legend.open")}>
              <Icon icon={InformationCircleIcon} size="sm" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-auto min-w-48 p-1">
            <ul className="flex flex-col">
              {KEYS[variant].map(({ key, look }) => (
                <li key={key} className="flex h-8 items-center gap-2.5 px-2 text-body text-primary">
                  <span className="flex w-5 justify-center" aria-hidden>
                    <span className={cn("block size-3.5 rounded-glyph", look)} />
                  </span>
                  {t(`legend.${key}`)}
                </li>
              ))}
            </ul>
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
};

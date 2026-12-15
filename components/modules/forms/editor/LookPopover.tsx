"use client";

import { useTranslations } from "next-intl";
import { Image01Icon, PaintBoardIcon, PaintBucketIcon, Tick02Icon, UnavailableIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { FORM_ICON_SVG, formColour } from "@/components/modules/forms/shared";
import { cn } from "@/lib/cn";
import { FORM_COLOURS, FORM_ICONS, type FormHeader } from "@/models/forms";

const HEADERS: { value: FormHeader; icon: typeof Image01Icon; word: "none" | "color" | "image" }[] = [
  { value: "NONE", icon: UnavailableIcon, word: "none" },
  { value: "COLOR", icon: PaintBucketIcon, word: "color" },
  { value: "IMAGE", icon: Image01Icon, word: "image" },
];

const sameColour = (a: string, b: string) => a.toUpperCase() === b.toUpperCase();

/** Look: the header (none, the colour, a picture), one of the twelve colours, one of the sixteen icons. */
export function LookPopover({
  colour,
  icon,
  header,
  onChange,
}: {
  colour: string;
  icon: string;
  header: FormHeader;
  onChange: (look: { colour?: string; icon?: string; header?: FormHeader }) => void;
}) {
  const t = useTranslations("formsEditor");
  const label = "text-hint font-medium text-tertiary";
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button type="button" variant="secondary" size="sm" className="gap-1.5">
          <Icon icon={PaintBoardIcon} size="sm" />
          {t("head.look")}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="flex w-110 max-w-[calc(100vw-2rem)] flex-col gap-2.5 bg-card">
        <span className={label}>{t("look.header")}</span>
        <div role="radiogroup" aria-label={t("look.header")} className="grid grid-cols-3 gap-2">
          {HEADERS.map((h) => {
            const on = header === h.value;
            return (
              <button
                key={h.value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => onChange({ header: h.value })}
                className={cn(
                  "flex h-14 flex-col items-center justify-center gap-1 rounded-popover border text-hint font-medium outline-none focus-visible:shadow-focus",
                  on ? "border-accent bg-accent-subtle text-accent-text" : "border-divider text-secondary hover:bg-subtle",
                )}
              >
                <Icon icon={h.icon} />
                {t(`look.${h.word}`)}
              </button>
            );
          })}
        </div>
        <span className={label}>{t("look.color")}</span>
        <div role="radiogroup" aria-label={t("look.color")} className="flex flex-wrap gap-1.5">
          {FORM_COLOURS.map((c, i) => {
            const on = sameColour(colour, c);
            return (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={i === 0 ? t("look.accent") : t("look.swatch", { number: i + 1 })}
                onClick={() => onChange({ colour: c })}
                style={{ background: formColour(c), ...(on ? { boxShadow: `0 0 0 2px var(--surface-card), 0 0 0 4px ${formColour(c)}` } : {}) }}
                className="flex size-7 items-center justify-center rounded-pill text-on-accent outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              >
                {on && <Icon icon={Tick02Icon} size="sm" />}
              </button>
            );
          })}
        </div>
        <span className={label}>{t("look.icon")}</span>
        <div role="radiogroup" aria-label={t("look.icon")} className="grid grid-cols-8 gap-1.5">
          {FORM_ICONS.map((code) => {
            const on = icon === code;
            return (
              <button
                key={code}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={t(`look.icons.${code}`)}
                title={t(`look.icons.${code}`)}
                onClick={() => onChange({ icon: code })}
                style={on ? { color: formColour(colour), boxShadow: `inset 0 0 0 1.5px ${formColour(colour)}` } : undefined}
                className={cn(
                  "flex size-10 items-center justify-center rounded-popover outline-none focus-visible:shadow-focus",
                  on ? "bg-mist" : "text-secondary hover:bg-subtle",
                )}
              >
                <Icon icon={FORM_ICON_SVG[code]} />
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

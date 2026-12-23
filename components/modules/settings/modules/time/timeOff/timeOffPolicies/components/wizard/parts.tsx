"use client";

import { useId, type FC, type KeyboardEvent, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight02Icon, Cancel01Icon, PlusSignIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { DecimalInput } from "@/components/ui/DecimalInput";
import { SegmentedControl, type SegmentedOption } from "@/components/ui/SegmentedControl";
import { cn } from "@/lib/cn";

/** The names of a window's steps over their bars; every one of them opens its step. */
export const StepBar = <T extends string>({
  steps,
  current,
  done,
  changed = [],
  onPick,
}: {
  steps: { id: T; label: string }[];
  current: T;
  /** Gone through: ticked, its bar filled. */
  done: readonly T[];
  /** Edited and not saved: a dot under the name. */
  changed?: readonly T[];
  onPick: (step: T) => void;
}) => {
  const t = useTranslations("timeOff.policyWizard");
  return (
    <ol className="mr-11 flex gap-1.5">
      {steps.map(({ id, label }) => {
        const isCurrent = id === current;
        const isDone = done.includes(id) && !isCurrent;
        return (
          <li key={id} className="min-w-0 flex-1">
            <button
              type="button"
              aria-current={isCurrent ? "step" : undefined}
              onClick={() => onPick(id)}
              className={cn(
                "flex w-full flex-col gap-2 rounded-control text-left text-label outline-none focus-visible:shadow-focus",
                isCurrent ? "font-semibold text-primary" : "font-normal hover:text-primary",
                !isCurrent && (isDone ? "text-secondary" : "text-tertiary"),
              )}
            >
              <span aria-hidden className={cn("h-1 w-full rounded-pill", isCurrent || isDone ? "bg-accent" : "bg-divider")} />
              <span className="flex min-w-0 items-center gap-1.5">
                {isDone ? <Icon icon={Tick02Icon} size="sm" className="shrink-0 text-accent-text" /> : null}
                <span className="truncate">{label}</span>
              </span>
              {changed.includes(id) ? (
                <span className="ml-1.5 size-1.5 rounded-pill bg-accent" role="img" aria-label={t("changedStep")} />
              ) : null}
            </button>
          </li>
        );
      })}
    </ol>
  );
};

const STEP_BY_KEY: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
const COLUMNS = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" } as const;

export type PictureOption<T extends string> = {
  value: T;
  title: string;
  text?: string;
  /** What the picture shows, in words. */
  caption: string;
  picture: ReactNode;
};

/** The main choice of a step as cards with a picture each. A radio group: the arrow keys move the choice. */
export const PictureCards = <T extends string>({
  options,
  value,
  onChange,
  label,
  disabled = false,
}: {
  options: PictureOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  disabled?: boolean;
}) => {
  const id = useId();
  const move = (event: KeyboardEvent, from: number) => {
    const step = STEP_BY_KEY[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (from + step + options.length) % options.length;
    onChange(options[next].value);
    document.getElementById(`${id}-${next}`)?.focus();
  };
  return (
    <div role="radiogroup" aria-label={label} className={cn("grid grid-cols-1 gap-3", COLUMNS[options.length as keyof typeof COLUMNS])}>
      {options.map((option, index) => {
        const picked = option.value === value;
        return (
          <button
            key={option.value}
            id={`${id}-${index}`}
            type="button"
            role="radio"
            aria-checked={picked}
            aria-label={option.title}
            tabIndex={picked ? 0 : -1}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => move(event, index)}
            className={cn(
              "flex flex-col overflow-hidden rounded-(--radius-joiner-icon) border bg-card text-left outline-none focus-visible:shadow-focus",
              picked ? "border-accent ring-3 ring-accent-subtle" : "border-field hover:border-accent",
              disabled && "cursor-not-allowed opacity-60",
            )}
          >
            <span
              className={cn(
                "flex h-32 flex-col items-center justify-center gap-2.5 px-2 text-center",
                picked ? "bg-accent-subtle" : "bg-mist",
              )}
            >
              {option.picture}
              <span className="text-hint font-medium text-secondary">{option.caption}</span>
            </span>
            <span className="flex flex-col px-4 py-3">
              <span className="text-status-line font-medium text-primary">{option.title}</span>
              {option.text ? <span className="text-label font-normal text-tertiary">{option.text}</span> : null}
            </span>
          </button>
        );
      })}
    </div>
  );
};

/** A white tile with one icon. */
export const IconTile: FC<{ icon: IconSvgElement }> = ({ icon }) => (
  <span aria-hidden className="grid size-[72px] place-items-center rounded-(--radius-joiner-icon) bg-card text-accent-text shadow-popover">
    <Icon icon={icon} className="size-9" />
  </span>
);

/** A page of a tear-off calendar with a number on it. */
export const CalendarTile: FC<{ month?: string; picked?: boolean; faded?: boolean; children: ReactNode }> = ({
  month,
  picked,
  faded,
  children,
}) => (
  <span aria-hidden className="flex h-[78px] w-[72px] flex-col overflow-hidden rounded-(--radius-canvas-bar) bg-card shadow-popover">
    <span
      className={cn(
        "flex h-[22px] items-center justify-center text-hint font-semibold",
        picked ? "bg-accent text-on-accent" : "bg-accent-subtle text-accent-text",
      )}
    >
      {month}
    </span>
    <span className={cn("flex flex-1 items-center justify-center text-page-title", faded ? "text-tertiary" : "text-primary")}>
      {children}
    </span>
  </span>
);

/** What is left as one period ends, and as the next begins. */
export const CarryPicture: FC<{ left: number; moved: number; picked: boolean; months: [string, string] }> = ({
  left,
  moved,
  picked,
  months,
}) => (
  <span className="flex items-center gap-3">
    <CalendarTile month={months[0]}>{left}</CalendarTile>
    <Icon icon={ArrowRight02Icon} size="sm" className="text-tertiary" />
    <CalendarTile month={months[1]} picked={picked && moved > 0} faded={moved === 0}>{moved}</CalendarTile>
  </span>
);

/** A day as a bar, the part that is asked for filled. */
export const DayPicture: FC<{ part?: "half" | "hours" }> = ({ part }) => (
  <span aria-hidden className="flex h-11 w-[120px] gap-1 rounded-(--radius-canvas-tool) bg-card p-1.5 shadow-popover">
    <span className={cn("rounded-control bg-accent", part === "hours" ? "w-1/4" : "flex-1")} />
    {part ? <span className="flex-1 rounded-control bg-mist" /> : null}
  </span>
);

const MONTHS_SHOWN = 8;

/** Months in a row, the ones a day can be used in filled; without `count` they run out of the picture. */
export const MonthsPicture: FC<{ count?: number }> = ({ count }) =>
  count === undefined ? (
    <span aria-hidden className="flex h-11 w-[150px] gap-1 rounded-l-(--radius-canvas-tool) bg-card py-1.5 pl-1.5">
      {Array.from({ length: MONTHS_SHOWN - 1 }, (_, i) => <span key={i} className="flex-1 rounded-control bg-accent" />)}
    </span>
  ) : (
    <span aria-hidden className="flex h-11 w-[150px] gap-1 rounded-(--radius-canvas-tool) bg-card p-1.5 shadow-popover">
      {Array.from({ length: MONTHS_SHOWN }, (_, i) => (
        <span key={i} className={cn("flex-1 rounded-control", i < count ? "bg-accent" : "bg-mist")} />
      ))}
    </span>
  );

/** The heading of a group of rows, a line above it. */
export const Group: FC<{ title: string; first?: boolean; children: ReactNode }> = ({ title, first, children }) => (
  <section aria-label={title} className={cn("flex flex-col gap-3", !first && "border-t border-divider pt-3.5")}>
    <h3 className="text-card-title text-primary">{title}</h3>
    {children}
  </section>
);

/** Two rows to a line. */
export const Pair: FC<{ children: ReactNode }> = ({ children }) => (
  <div className="grid gap-x-8 gap-y-2.5 lg:grid-cols-2">{children}</div>
);

/** A setting: its name on the left, its controls after it. `wide` gives the name the room of a question, `fit` keeps it on one line. */
export const Row: FC<{
  label: string;
  wide?: boolean;
  fit?: boolean;
  hint?: ReactNode;
  /** An added rule: takes it off again. */
  onRemove?: () => void;
  children: ReactNode;
}> = ({ label, wide, fit, hint, onRemove, children }) => {
  const t = useTranslations("timeOff.policyWizard");
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className={cn("relative", onRemove && "pr-10")}>
      <div className="flex min-h-10 flex-wrap items-center gap-x-3 gap-y-2">
        <span id={id} className={cn("shrink-0 text-body text-secondary", wide ? "w-[230px]" : fit ? "min-w-[132px] whitespace-nowrap" : "w-[132px]")}>{label}</span>
        <div className="flex min-w-0 flex-wrap items-center gap-2">{children}</div>
      </div>
      {hint ? <p className={cn("mt-1 text-hint text-tertiary", wide && "sm:pl-[242px]")}>{hint}</p> : null}
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={t("removeRule", { rule: label })}
          className="absolute top-1 right-0 grid size-8 place-items-center rounded-control text-tertiary outline-none hover:bg-mist hover:text-primary focus-visible:shadow-focus"
        >
          <Icon icon={Cancel01Icon} size="sm" />
        </button>
      ) : null}
    </div>
  );
};

export const Words: FC<{ children: ReactNode }> = ({ children }) => (
  <span className="whitespace-nowrap text-body text-secondary">{children}</span>
);

export const Choice = <T extends string>(props: {
  label: string;
  options: SegmentedOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  disabled?: boolean;
}) => (
  <SegmentedControl
    size="pill"
    fill={false}
    aria-label={props.label}
    options={props.options}
    value={props.value}
    onChange={props.onChange}
    disabled={props.disabled}
    className="max-w-full"
  />
);

export const YesNo: FC<{ label: string; value: boolean; onChange: (value: boolean) => void; yesFirst?: boolean }> = ({
  label,
  value,
  onChange,
  yesFirst = true,
}) => {
  const t = useTranslations("timeOff.policyWizard");
  const yes = { value: "yes" as const, label: t("yes") };
  const no = { value: "no" as const, label: t("no") };
  return (
    <Choice label={label} options={yesFirst ? [yes, no] : [no, yes]} value={value ? "yes" : "no"} onChange={(v) => onChange(v === "yes")} />
  );
};

/** A number inside a sentence; the words around it say what it counts. */
export const NumberBox: FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Written before the number, inside the field. */
  sign?: string;
  wide?: boolean;
}> = ({ label, value, onChange, placeholder, sign, wide }) => (
  <span className={cn("relative shrink-0", wide ? "w-24" : "w-[72px]")}>
    {sign ? (
      <span aria-hidden className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-body text-primary">{sign}</span>
    ) : null}
    <DecimalInput
      aria-label={label}
      value={value}
      onValueChange={onChange}
      placeholder={placeholder}
      className={cn("h-9", sign && "pl-5")}
    />
  </span>
);

/** The rules that can still be added. */
export const RuleChips = <T extends string>({ rules, onAdd }: { rules: { id: T; label: string }[]; onAdd: (rule: T) => void }) =>
  rules.length > 0 ? (
    <div className="flex flex-wrap gap-2">
      {rules.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          onClick={() => onAdd(id)}
          className="inline-flex h-8 items-center gap-1.5 rounded-pill border border-field bg-card px-3 text-label text-primary outline-none hover:bg-mist focus-visible:shadow-focus"
        >
          <Icon icon={PlusSignIcon} size="sm" className="text-tertiary" />
          {label}
        </button>
      ))}
    </div>
  ) : null;

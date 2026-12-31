"use client";

import { useTranslations } from "next-intl";
import { PencilEdit02Icon, Tick02Icon } from "@hugeicons/core-free-icons";

import type { FillIn, FillInProblem, FillInValues } from "@/api/modules/signing/dto";
import { Button } from "@/components/desact/button";
import { FieldError, FieldErrorProvider } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { Label } from "@/components/desact/label";
import { RequiredMark } from "@/components/ui/RequiredLabel";
import { DatePicker } from "@/components/ui/DatePicker";
import { cn } from "@/lib/cn";
import { useDisplayLocale } from "@/lib/date";
import { FILL_IN_MAX, isKnown, thingInSentence } from "./fillIns";

export const fillInFieldId = (id: string) => `fill-in-${id}`;

/** "1 Your details — 2 Sign" over the panel; done is a tick. */
export function DetailsSteps({ done }: { done: boolean }) {
  const t = useTranslations("signing.details");
  const mark = "flex size-[22px] shrink-0 items-center justify-center rounded-pill border text-step-mark";
  return (
    <ol className="flex items-center gap-2 text-label text-secondary">
      <li className="flex items-center gap-2" aria-current={done ? undefined : "step"}>
        {done ? (
          <span aria-hidden className={cn(mark, "border-status-approved-fill bg-status-approved-fill text-on-inverse")}>
            <Icon icon={Tick02Icon} size="sm" className="size-3.5" />
          </span>
        ) : (
          <span aria-hidden className={cn(mark, "border-accent bg-accent text-on-accent")}>1</span>
        )}
        {t("title")}
      </li>
      <li aria-hidden className="mx-0.5 h-0.5 w-6 bg-field" />
      <li className="flex items-center gap-2" aria-current={done ? "step" : undefined}>
        <span aria-hidden className={cn(mark, done ? "border-accent bg-accent text-on-accent" : "border-strong text-secondary")}>2</span>
        {t("sign")}
      </li>
    </ol>
  );
}

/** A field for each thing the document asks its signer for. A known one is shown and cannot be typed over. */
export function DetailsFields({
  fillIns,
  values,
  problems,
  onChangeAction,
}: {
  fillIns: FillIn[];
  values: FillInValues;
  problems: FillInProblem[];
  onChangeAction: (id: string, value: string) => void;
}) {
  const t = useTranslations("signing.details");
  const locale = useDisplayLocale();
  const wordsFor = (one: FillIn) =>
    one.kind === "PHONE" && one.name.trim().toLowerCase() === "phone"
      ? t("needPhone")
      : t("need", { thing: thingInSentence(one.name, locale) });
  return (
    <div className="flex flex-col gap-5.5 max-md:gap-3.5">
      {fillIns.map((one) => {
        const id = fillInFieldId(one.id);
        const known = isKnown(one);
        const wrong = problems.some((problem) => problem.id === one.id);
        const value = known ? one.value ?? "" : values[one.id] ?? "";
        return (
          <div key={one.id} className="flex flex-col gap-1.5">
            <Label htmlFor={id}>{one.name}<RequiredMark /></Label>
            <FieldErrorProvider shown={wrong}>
              {one.kind === "DATE" && !known ? (
                <DatePicker id={id} value={value} onChange={(next) => onChangeAction(one.id, next)} invalid={wrong} placeholder={t("pickDate")} />
              ) : (
                <Input
                  id={id}
                  type={one.kind === "EMAIL" ? "email" : one.kind === "PHONE" ? "tel" : "text"}
                  autoComplete={one.kind === "EMAIL" ? "email" : one.kind === "PHONE" ? "tel" : one.kind === "ADDRESS" ? "street-address" : "off"}
                  maxLength={FILL_IN_MAX}
                  readOnly={known}
                  value={value}
                  aria-invalid={wrong || undefined}
                  placeholder={one.kind === "PHONE" ? t("phonePlaceholder") : one.kind === "ADDRESS" ? t("addressPlaceholder") : undefined}
                  onChange={(e) => onChangeAction(one.id, e.target.value)}
                />
              )}
              <FieldError className="mt-0">{wrong ? wordsFor(one) : null}</FieldError>
            </FieldErrorProvider>
          </div>
        );
      })}
    </div>
  );
}

/** What went into the document, before Sign: typed, with the way back to change it, or read from the profile. */
export function DetailsSummary({
  rows,
  title,
  hint,
  onChangeAction,
}: {
  rows: { id: string; name: string; value: string }[];
  title?: string;
  hint?: string;
  onChangeAction?: () => void;
}) {
  const t = useTranslations("signing.details");
  return (
    <div className="relative flex flex-col gap-2 rounded-card bg-subtle px-3.5 py-3">
      {title && <p className="mb-1.5 text-label text-tertiary">{title}</p>}
      <dl className="flex flex-col gap-2">
        {rows.map((row, i) => (
          <div key={row.id} className={cn("flex min-w-0 flex-col", i === 0 && onChangeAction && "pr-24")}>
            <dt className="text-hint text-tertiary">{row.name}</dt>
            <dd className="text-body font-medium break-words text-primary">{row.value}</dd>
          </div>
        ))}
      </dl>
      {hint && <p className="mt-1.5 text-hint text-tertiary">{hint}</p>}
      {onChangeAction && (
        <Button type="button" variant="ghost" size="sm" className="absolute top-2 right-2 text-accent-text" onClick={onChangeAction}>
          <Icon icon={PencilEdit02Icon} size="sm" />
          {t("change")}
        </Button>
      )}
    </div>
  );
}

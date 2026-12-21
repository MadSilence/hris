"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Field, FieldStack, MistNote } from "../parts/parts";
import { RelativeDays } from "../parts/RelativeDays";
import { errorFor } from "../parts/problems";
import type { TriggerPartProps } from "./triggerPartProps";

/**
 * A public holiday comes up: how many days before or after it, or on the day. Whose holidays is the person's own
 * calendar, so there is nothing else to choose.
 */
export const HolidayTriggerFields: React.FC<TriggerPartProps> = ({ trigger, problems, onTrigger }) => {
  const t = useTranslations("automationsSettings");
  const whenId = React.useId();
  const lastDirection = React.useRef<"BEFORE" | "AFTER">(trigger.direction === "AFTER" ? "AFTER" : "BEFORE");
  const onDay = trigger.direction === "ON";
  const daysError = errorFor(t, problems, "trigger.days");

  return (
    <FieldStack>
      <Field label={t("date.when")} labelId={whenId} error={daysError}>
        <RelativeDays
          days={trigger.days}
          direction={onDay ? null : trigger.direction === "AFTER" ? "AFTER" : "BEFORE"}
          onDays={(days) => onTrigger({ days })}
          onDirection={(direction) => {
            lastDirection.current = direction;
            onTrigger({ direction });
          }}
          onTheDay={{
            checked: onDay,
            onChange: (checked) => onTrigger({ direction: checked ? "ON" : lastDirection.current }),
          }}
          invalid={Boolean(daysError)}
        />
      </Field>
      <MistNote>{t("holiday.whose")}</MistNote>
    </FieldStack>
  );
};

"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { UserGroupIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { RadioGroup, RadioGroupItem } from "@/components/desact/radio-group";
import { Field, FieldStack, GreyLine, Hint, MistNote, WindowSection } from "../parts/parts";
import { ConditionLine } from "../conditions/ConditionSummary";
import { useConditionFields } from "../conditions/ConditionBuilder";
import { rowToFilter, type ConditionRow } from "@/components/audience/conditionRow";
import { treeFromSegment } from "../conditions/segmentRows";
import type { Joiner } from "../conditions/conditionTree";
import type { TriggerPartProps } from "./triggerPartProps";
import { allSteps } from "../../model/tree";

/**
 * What leaving the group takes back: a time-off policy always goes back, so a rule that gives nothing else has no
 * choice to make; one that also gives other things chooses for those.
 */
export const leavingChoice = (definition: TriggerPartProps["definition"]): "NONE" | "CHOOSE" | "POLICY_ONLY" => {
  const placing = allSteps(definition).filter((s) => !s.skipped && (s.type === "ASSIGN" || s.type === "GRANT_TIME_OFF_POLICY"));
  const policies = placing.filter((s) => s.type === "GRANT_TIME_OFF_POLICY").length;
  if (policies === 0) return "NONE";
  return policies === placing.length ? "POLICY_ONLY" : "CHOOSE";
};

/** Who it runs for in one line: "Department is Engineering and Office is Vilnius", or everyone; a nested group in brackets. */
export const WhoLine: React.FC<{ definition: TriggerPartProps["definition"] }> = ({ definition }) => {
  const t = useTranslations("automationsSettings");
  const { catalog, dtos } = useConditionFields();
  const { tree } = treeFromSegment(definition.conditions ?? null);
  if (tree.items.length === 0) return <>{t("who.everyone")}</>;
  const word = (j: Joiner) => ` ${j === "OR" ? t("conditions.orLower") : t("conditions.andLower")} `;
  const line = (row: ConditionRow) => <ConditionLine filter={rowToFilter(row)} catalog={catalog} dtos={dtos} />;
  return (
    <>
      {tree.items.map((item, i) => (
        <React.Fragment key={item.kind === "row" ? `r${item.row.id}` : `g${item.group.id}`}>
          {i > 0 && word(tree.joiner)}
          {item.kind === "row" ? (
            line(item.row)
          ) : (
            <>
              {"("}
              {item.group.rows.map((row, k) => (
                <React.Fragment key={row.id}>
                  {k > 0 && word(item.group.joiner)}
                  {line(row)}
                </React.Fragment>
              ))}
              {")"}
            </>
          )}
        </React.Fragment>
      ))}
    </>
  );
};

/**
 * Someone joins a group: the group is Who it runs for — said in a Mist note, then shown as a button that opens the Who
 * it runs for window, where it is changed; then the section "When someone stops matching".
 */
export const JoinsGroupFields: React.FC<TriggerPartProps> = ({ definition, trigger, onTrigger, onOpenWho }) => {
  const t = useTranslations("automationsSettings");
  const whoId = React.useId();
  const choice = leavingChoice(definition);
  return (
    <FieldStack>
      <MistNote>
        {t.rich("joins.line", {
          b: (chunks) => <span className="font-semibold">{chunks}</span>,
          who: () => <WhoLine definition={definition} />,
        })}
      </MistNote>
      <Field label={t("who.title")} labelId={whoId} hint={t("joins.change")}>
        <Button type="button" variant="secondary" size="sm" className="w-fit max-w-full" onClick={() => onOpenWho?.()}>
          <Icon icon={UserGroupIcon} size="sm" />
          <span className="truncate">
            <WhoLine definition={definition} />
          </span>
        </Button>
      </Field>
      <WindowSection title={t("joins.stops")}>
        {choice === "POLICY_ONLY" ? (
          <GreyLine>{t("joins.policyTakenBack")}</GreyLine>
        ) : (
        <RadioGroup
          value={trigger.onLeave ?? "TAKE_BACK"}
          onValueChange={(v) => onTrigger({ onLeave: v === "KEEP" ? "KEEP" : "TAKE_BACK" })}
          aria-label={t("joins.stops")}
          className="gap-2.5"
        >
          <label className="flex cursor-pointer items-start gap-2.5">
            <RadioGroupItem value="TAKE_BACK" className="mt-0.5" />
            <span className="flex flex-col gap-0.5">
              <span className="text-body">{t("joins.takeBack")}</span>
              <Hint>{t("joins.takeBackHint")}</Hint>
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-2.5">
            <RadioGroupItem value="KEEP" className="mt-0.5" />
            <span className="flex flex-col gap-0.5">
              <span className="text-body">{t("joins.keep")}</span>
              {choice === "CHOOSE" && <Hint>{t("joins.keepPolicyHint")}</Hint>}
            </span>
          </label>
        </RadioGroup>
        )}
      </WindowSection>
    </FieldStack>
  );
};

/** Someone is hired, a termination is scheduled, a last working day comes: nothing to set — one grey line. */
export const NoSettingsLine: React.FC<{ type: "PERSON_HIRED" | "TERMINATION_SCHEDULED" | "LAST_WORKING_DAY_ARRIVES" }> = ({ type }) => {
  const t = useTranslations("automationsSettings");
  return <GreyLine>{t(`noSettings.${type}`)}</GreyLine>;
};

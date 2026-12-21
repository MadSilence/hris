"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Alert02Icon } from "@hugeicons/core-free-icons";
import { InlineAlert } from "@/components/desact/alert";
import type { AutomationCatalog, AutomationDefinition, AutomationEventOption, StepSpec } from "@/models/automations";
import type { StepFieldsProps } from "../../contracts";
import { StepReadRows } from "../read/StepReadRows";
import { FieldStack, MistNote, PartDivider } from "../parts/parts";
import { CommonFields } from "./CommonFields";
import { ApprovalFields, EmailFields, NotifyFields, ReviewFields, SignFields, SurveyFields, TaskFields } from "./PeopleSteps";
import { AssignFields, PolicyFields } from "./RecordSteps";
import { SplitFields } from "./SplitFields";
import { WaitFields } from "./WaitFields";
import { FormStepFields } from "./FormSteps";
import type { StepPartProps } from "./stepPartProps";
import { allSteps, numbers, unsignedDocumentWait } from "../../model/tree";

/** The trigger's event, when it is one — it adds placeholders and "The approver". */
export const eventOf = (definition: AutomationDefinition, catalog: AutomationCatalog): AutomationEventOption | null => {
  const trigger = definition.trigger;
  if (trigger?.type !== "EVENT" || !trigger.event) return null;
  return catalog.events.find((e) => e.value === trigger.event) ?? null;
};

/** A holiday trigger's own fields: the holiday's name and its date. */
export const HOLIDAY_PLACEHOLDERS = ["holidayName", "holidayDate"] as const;

/**
 * The fields a text may insert: the catalogue's, the trigger event's and a holiday's, once each — and "document", the signed
 * document, when the automation sends one for signature.
 */
export const placeholdersOf = (definition: AutomationDefinition, catalog: AutomationCatalog): string[] => [
  ...new Set([
    ...(catalog.placeholders ?? []),
    ...(eventOf(definition, catalog)?.placeholders ?? []),
    ...(definition.trigger?.type === "PUBLIC_HOLIDAY" ? HOLIDAY_PLACEHOLDERS : []),
    ...(allSteps(definition).some((s) => s.type === "SIGN_DOCUMENT") ? ["document"] : []),
  ]),
];

/** The step has nothing to choose, only a day it never comes before. */
const SetInactiveNote: React.FC = () => {
  const t = useTranslations("automationsSettings");
  return <MistNote>{t("setInactive.waits")}</MistNote>;
};

const OwnFields: React.FC<StepPartProps> = (props) => {
  switch (props.step.type) {
    case "NOTIFY":
      return <NotifyFields {...props} />;
    case "SEND_EMAIL":
      return <EmailFields {...props} />;
    case "CREATE_TASK":
      return <TaskFields {...props} />;
    case "REQUEST_APPROVAL":
      return <ApprovalFields {...props} />;
    case "START_REVIEW":
      return <ReviewFields {...props} />;
    case "WAIT_UNTIL":
      return <WaitFields {...props} />;
    case "ASSIGN":
    case "UNASSIGN":
      return <AssignFields {...props} />;
    case "GRANT_TIME_OFF_POLICY":
      return <PolicyFields {...props} />;
    case "SPLIT":
      return <SplitFields {...props} />;
    case "SIGN_DOCUMENT":
      return <SignFields {...props} />;
    case "SEND_FORM":
      return <FormStepFields {...props} />;
    case "SEND_SURVEY":
      return <SurveyFields {...props} />;
    case "SET_INACTIVE":
      return <SetInactiveNote />;
    default:
      return null;
  }
};

/**
 * One step's settings: the step's own fields, a divider, then the common When and Only if. Read
 * mode is icon rows. Each step gets fresh field state (a key), so switching steps never carries a half-typed
 * value across.
 */
export const StepFields: React.FC<StepFieldsProps> = ({ definition, step, catalog, readOnly, problems, onChange }) => {
  const t = useTranslations("automationsSettings");
  if (readOnly) return <StepReadRows definition={definition} step={step} catalog={catalog} />;
  const props: StepPartProps = {
    definition,
    step,
    catalog,
    problems,
    onStep: (patch: Partial<StepSpec>) => onChange({ ...step, ...patch }),
    event: eventOf(definition, catalog),
    placeholders: placeholdersOf(definition, catalog),
  };
  // A warning, not a problem — the step still saves.
  const unsigned = unsignedDocumentWait(definition, step);
  return (
    <FieldStack key={step.id}>
      <OwnFields {...props} />
      {unsigned && (
        <InlineAlert tone="pending" icon={Alert02Icon}>
          {t("documentAfterWait", { number: numbers(definition)[unsigned.id] ?? "" })}
        </InlineAlert>
      )}
      <PartDivider />
      <CommonFields definition={definition} step={step} catalog={catalog} problems={problems} onStep={props.onStep} />
    </FieldStack>
  );
};

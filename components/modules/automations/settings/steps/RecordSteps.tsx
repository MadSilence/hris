"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useReferenceOptions, withHeld } from "@/components/hooks/useReferenceOptions";
import { useTimeOffPolicies } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies";
import { TimeOffPolicyStatus } from "@/api/modules/timeOff/timeOffPolicies/dto";
import type { AssignableType } from "@/models/automations";
import type { ReferenceValueSource } from "@/models/user/fields";
import { CompactPick, type PickOption } from "../conditions/chrome";
import { Field, FieldStack, MistNote } from "../parts/parts";
import { errorFor, type SettingsTranslator } from "../parts/problems";
import type { StepPartProps } from "./stepPartProps";
import { compareNames } from "@/lib/compareNames";

/** Where the things of each kind are read from — the reference catalogues every picker of the app uses. */
export const ASSIGNABLE_SOURCE: Record<Exclude<AssignableType, "TIME_OFF_POLICY">, ReferenceValueSource> = {
  ROLE: "roles",
  TEAM: "teams",
  DEPARTMENT: "departments",
  LEGAL_ENTITY: "legalEntities",
  OFFICE: "offices",
  JOB: "jobs",
};

/** Assign or unassign: the action, what kind of thing, and which. */
export const AssignFields: React.FC<StepPartProps> = ({ step, catalog, problems, onStep }) => {
  const t = useTranslations("automationsSettings");
  const tA = useTranslations("automations");
  const actionId = React.useId();
  const kinds = catalog.assignableTypes.filter((k) => k !== "TIME_OFF_POLICY");
  const kind = step.assignableType && step.assignableType !== "TIME_OFF_POLICY" ? step.assignableType : null;
  const source = kind ? ASSIGNABLE_SOURCE[kind] : undefined;
  const reference = useReferenceOptions(source, Boolean(source));

  const options: PickOption[] = [...withHeld(reference.options, reference.known, [step.assignableId])]
    .sort((a, b) => compareNames(a.label, b.label))
    .map((o) => ({ value: o.id, label: o.label }));
  const value = step.assignableId ?? null;
  const unread = reference.isLoading || reference.isError;
  const gone = Boolean(step.assignableId) && !unread && !options.some((o) => o.value === value);

  return (
    <FieldStack>
      <Field label={t("assign.action")} labelId={actionId} error={errorFor(t, problems, "action")}>
        <SegmentedControl<"ASSIGN" | "UNASSIGN">
          size="window"
          aria-labelledby={actionId}
          value={step.type === "UNASSIGN" ? "UNASSIGN" : "ASSIGN"}
          onChange={(type) => onStep({ type })}
          options={[
            { value: "ASSIGN", label: t("assign.assign") },
            { value: "UNASSIGN", label: t("assign.unassign") },
          ]}
        />
      </Field>
      <Field label={t("assign.what")} required error={errorFor(t, problems, "assignableType")}>
        <CompactPick
          size="md"
          options={kinds.map((k) => ({ value: k, label: tA(`assignable.${k}`) }))}
          value={kind}
          onChange={(v) => onStep({ assignableType: v as AssignableType, assignableId: null })}
          placeholder={t("assign.pickWhat")}
          emptyLabel={t("common.noResults")}
          ariaLabel={t("assign.what")}
        />
      </Field>
      {kind && (
        <Field label={t("assign.which")} required error={gone ? t("problems.removed") : errorFor(t, problems, "assignableId")}>
          <CompactPick
            size="md"
            options={options}
            value={gone ? null : value}
            onChange={(v) => onStep({ assignableId: v })}
            placeholder={t("assign.pickWhich")}
            emptyLabel={t("common.noResults")}
            ariaLabel={t("assign.which")}
            loading={reference.isLoading}
            invalid={gone || Boolean(errorFor(t, problems, "assignableId"))}
          />
        </Field>
      )}
      <MistNote>{t("assign.note")}</MistNote>
    </FieldStack>
  );
};

/**
 * A policy row's words: "Everyone" when an automation that is on gives it to everybody, else its yearly
 * amount — "{n} days" or "No limit".
 */
export const policyHint = (
  t: SettingsTranslator,
  p: { unlimitedQuota: boolean; yearlyQuota: number | null },
  everyone: boolean,
): string | undefined =>
  everyone
    ? t("policy.everyone")
    : p.unlimitedQuota
      ? t("policy.unlimited")
      : p.yearlyQuota != null
        ? t("policy.days", { count: p.yearlyQuota })
        : undefined;

/**
 * Grant a time-off policy: the company's policies A–Z with their yearly amount. No "Changes with each
 * person" group — a policy is not bound to a place, so there is nothing to resolve it from.
 */
export const PolicyFields: React.FC<StepPartProps> = ({ step, catalog, problems, onStep }) => {
  const t = useTranslations("automationsSettings");
  const policies = useTimeOffPolicies();
  const forEveryone = new Set(catalog.policiesForEveryone ?? []);
  // A draft cannot be given to anyone yet, so a flow cannot grant it either.
  const list = [...(policies.data ?? [])].filter((p) => p.status === TimeOffPolicyStatus.Active).sort((a, b) => compareNames(a.name, b.name));
  const gone = Boolean(step.policyId) && !policies.isLoading && !list.some((p) => p.id === step.policyId);
  return (
    <FieldStack>
      <Field label={t("policy.label")} required error={gone ? t("problems.policyGone") : errorFor(t, problems, "policyId")}>
        <CompactPick
          size="md"
          options={list.map((p) => ({
            value: p.id,
            label: p.name,
            group: t("policy.az"),
            hint: policyHint(t, p, forEveryone.has(p.id)),
          }))}
          value={gone ? null : step.policyId ?? null}
          onChange={(policyId) => onStep({ policyId })}
          placeholder={t("policy.pick")}
          emptyLabel={t("policy.noPolicies")}
          ariaLabel={t("policy.label")}
          loading={policies.isLoading}
          failed={policies.isError ? { onRetry: () => void policies.refetch() } : null}
          invalid={gone || Boolean(errorFor(t, problems, "policyId"))}
        />
      </Field>
      <MistNote>{t("policy.note")}</MistNote>
    </FieldStack>
  );
};

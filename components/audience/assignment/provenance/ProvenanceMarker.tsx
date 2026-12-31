"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { RepeatIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { showError, showSuccess } from "@/lib/errors/errorToast";
import { useReturnToRule } from "@/components/modules/automations/hooks";
import type { AssignableType, AssignmentProvenance } from "@/models/automations";

/**
 * The profile's built-in fields that an assignment fills, and the type each is assigned as. The holiday calendar is
 * not one: it comes from where the person works, and the field itself says so.
 */
export const PROVENANCE_FIELD_TYPES: Record<string, AssignableType> = {
  "sys:office": "OFFICE",
  "sys:department": "DEPARTMENT",
  "sys:team": "TEAM",
  "sys:legal_entity": "LEGAL_ENTITY",
  "sys:role": "ROLE",
  "sys:job": "JOB",
};

/** What a person has at most one of: giving another replaces it. */
export const SINGLE_VALUED: ReadonlySet<AssignableType> = new Set<AssignableType>(["OFFICE", "DEPARTMENT", "LEGAL_ENTITY", "JOB"]);

/**
 * Whose decision a value is: "From rule: …" when a live rule set it; for a hand value that holds a rule off,
 * "Set by hand — Return to Rule", which only an editor sees (the server guards the write).
 * Renders nothing for a plain hand value — marking every one would bury the two that matter.
 */
export const ProvenanceMarker: React.FC<{
  userId: string;
  fieldId: string;
  provenance: AssignmentProvenance[] | undefined;
  canEdit: boolean;
  /** The profile reads the person from its own cache; it is told to read them again. */
  onReturned?: () => void;
}> = ({ userId, fieldId, provenance, canEdit, onReturned }) => {
  const t = useTranslations("access");
  const type = PROVENANCE_FIELD_TYPES[fieldId];
  if (!type || !provenance) return null;

  const entries = provenance.filter((p) => p.assignableType === type);
  const fromRule = entries.filter((p) => p.origin === "RULE" && p.rule);
  const overriding = SINGLE_VALUED.has(type) ? entries.find((p) => p.origin === "HAND" && p.overriddenRule) : undefined;

  if (fromRule.length === 0 && !(overriding && canEdit)) return null;

  return (
    <div className="mt-1 space-y-0.5" data-test={`provenance-${fieldId}`}>
      {fromRule.map((p) => (
        <p key={p.assignableId} className="m-0 flex items-center gap-1.5 text-hint text-tertiary">
          <Icon icon={RepeatIcon} size="sm" className="flex-none" />
          {SINGLE_VALUED.has(type) || (fromRule.length === 1 && entries.length === 1)
            ? t("audience.provenance.fromRule", { rule: p.rule?.name ?? "" })
            : t("audience.provenance.nameFromRule", { name: p.assignableName ?? "", rule: p.rule?.name ?? "" })}
        </p>
      ))}
      {overriding && canEdit && (
        <p className="m-0 flex flex-wrap items-center gap-1.5 text-hint text-tertiary">
          {t("audience.provenance.setByHandRule", { rule: overriding.overriddenRule?.name ?? "" })}
          <ReturnToRuleButton
            userId={userId}
            assignableType={type}
            ruleName={overriding.overriddenRule?.name ?? ""}
            onReturned={onReturned}
          />
        </p>
      )}
    </div>
  );
};

/** Its own component so the mutation is mounted only where there is something to return to. */
const ReturnToRuleButton: React.FC<{
  userId: string;
  assignableType: AssignableType;
  ruleName: string;
  onReturned?: () => void;
}> = ({ userId, assignableType, ruleName, onReturned }) => {
  const t = useTranslations("access");
  const returnToRule = useReturnToRule();
  const onReturn = async () => {
    try {
      // Single-valued: the rule chooses the value, so no id.
      await returnToRule.mutateAsync({ userId, assignableType, assignableId: null });
      onReturned?.();
      showSuccess(t("audience.provenance.returnedToRule", { rule: ruleName }));
    } catch (error) {
      showError(error);
    }
  };
  return (
    <button
      type="button"
      onClick={() => void onReturn()}
      disabled={returnToRule.isPending}
      className="font-medium text-primary underline-offset-2 hover:underline disabled:opacity-50"
    >
      {t("audience.provenance.returnToRule")}
    </button>
  );
};

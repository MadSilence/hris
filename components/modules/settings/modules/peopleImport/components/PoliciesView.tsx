"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowRight02Icon, CalendarIcon } from "@hugeicons/core-free-icons";
import { NEW_POLICY, type PeopleImportDTO, type PeopleImportPolicyNeed } from "@/api/modules/peopleImport/dto";
import { Button } from "@/components/desact/button";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { FormError } from "@/components/feedback/FormError";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { messageForError } from "@/lib/errors/errorMessages";
import { useUpdatePeopleImport } from "../hooks";
import { ImportSheet } from "./parts";

/** Kinds of leave that have balances and no policy: a new one for each, or one the company has. */
export const PoliciesView: React.FC<{ file: PeopleImportDTO; onBack: () => void; onDone: () => void }> = ({ file, onBack, onDone }) => {
  const t = useTranslations("peopleImport");
  const tCommon = useTranslations("common");
  const needs = file.summary.policies ?? [];
  const [chosen, setChosen] = React.useState<Record<string, string | null>>(() =>
    Object.fromEntries(needs.map((need) => [need.key, need.choice ?? need.suggested])));
  const [tried, setTried] = React.useState(false);
  const update = useUpdatePeopleImport();
  const incomplete = needs.some((need) => !chosen[need.key]);

  const save = () => {
    setTried(true);
    if (incomplete) return;
    update.mutate(
      { batchId: file.batchId, id: file.id, body: { version: file.version, policyChoices: chosen as Record<string, string> } },
      { onSuccess: onDone },
    );
  };

  const nameOf = (need: PeopleImportPolicyNeed) => need.policy || need.leaveType;
  return (
    <ImportSheet
      icon={CalendarIcon}
      title={t("policies.title")}
      hint={t("policies.about", { count: needs.length })}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onBack}>{tCommon("actions.back")}</Button>
          <Button type="button" loading={update.isPending} onClick={save}>
            {Object.values(chosen).includes(NEW_POLICY) ? t("policies.make") : t("policies.continue")}
          </Button>
        </>
      }
    >
      <div>
        <div aria-hidden className="grid grid-cols-[minmax(0,1fr)_16px_234px] gap-x-4 border-b border-divider pb-2 text-hint font-medium text-tertiary">
          <span>{t("policies.inFile")}</span>
          <span />
          <span>{t("policies.inNoddo")}</span>
        </div>
        <ul>
          {needs.map((need) => (
            <li key={need.key} className="grid grid-cols-[minmax(0,1fr)_16px_234px] items-center gap-x-4 border-b border-divider py-3 last:border-b-0">
              <span className="min-w-0">
                <span className="block truncate text-body text-primary">{nameOf(need)}</span>
                <span className="block text-hint text-tertiary">
                  {need.yearlyDays === null
                    ? t("policies.people", { count: need.people })
                    : t("policies.peopleYearly", { count: need.people, days: need.yearlyDays })}
                </span>
              </span>
              <Icon icon={ArrowRight02Icon} size="sm" className="text-tertiary" />
              <SearchableSelect
                aria-label={t("policies.policyFor", { name: nameOf(need) })}
                aria-invalid={tried && !chosen[need.key]}
                placeholder={t("policies.choose")}
                findLabel={t("policies.find")}
                clearable={false}
                value={chosen[need.key]}
                onChange={(value) => setChosen((now) => ({ ...now, [need.key]: value }))}
                options={[
                  ...(need.mayMake ? [{ value: NEW_POLICY, label: t("policies.newPolicy", { name: nameOf(need) }) }] : []),
                  ...(file.summary.policyOptions ?? []).map((policy) => ({ value: policy.id, label: policy.name })),
                ]}
              />
            </li>
          ))}
        </ul>
      </div>
      {needs.some((need) => !need.mayMake) && <p className="text-hint text-tertiary">{t("policies.mayNotMake")}</p>}
      {tried && incomplete && <FieldError>{t("policies.chooseAll")}</FieldError>}
      <FormError message={update.error ? messageForError(update.error) : null} />
    </ImportSheet>
  );
};

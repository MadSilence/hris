"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { DialogFooter } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { RadioGroup, RadioGroupItem } from "@/components/desact/radio-group";
import { CountryPickerDialog } from "@/components/modules/settings/modules/time/timeOff/leaveLaw/components";
import { useLeaveLawCountries } from "@/components/modules/settings/modules/time/timeOff/leaveLaw/hooks";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { cn } from "@/lib/cn";
import type { PolicyWizardValues } from "../wizard";
import { POLICY_TEMPLATES, type PolicyTemplateId } from "./policyTemplates";

export type TemplateTab = "country" | "noddo";
const LINES = ["one", "two", "three"] as const;

/** Ready policies: a country's, added as drafts, or noddo's own, opened in the settings to be checked. Mounted while open. */
export const TemplateWindow: FC<{
  startTab: TemplateTab;
  onUse: (values: Partial<PolicyWizardValues>) => void;
  onBack?: () => void;
  onClose: () => void;
}> = ({ startTab, onUse, onBack, onClose }) => {
  const t = useTranslations("timeOff.templates");
  const { data: countries } = useLeaveLawCountries(true);
  // Until the countries are read, the tab asked for stands.
  const noCountries = countries?.length === 0;
  const [tab, setTab] = useState<TemplateTab>(startTab);
  const shown = noCountries ? "noddo" : tab;
  const [picked, setPicked] = useState<PolicyTemplateId>("small");
  const templates = POLICY_TEMPLATES.filter((one) => one.values !== null || !noCountries);

  const use = () => {
    const values = POLICY_TEMPLATES.find((one) => one.id === picked)?.values;
    if (values) onUse({ ...values, name: t("name") });
    else setTab("country");
  };

  return (
    <CountryPickerDialog
      title={t("title")}
      onBack={onBack}
      onClose={onClose}
      head={noCountries ? null : (
        <SegmentedControl<TemplateTab>
          aria-label={t("title")}
          fill={false}
          size="pill"
          className="self-center"
          value={shown}
          onChange={setTab}
          options={[{ value: "country", label: t("byCountry") }, { value: "noddo", label: t("noddo") }]}
        />
      )}
      instead={shown === "noddo" ? (
        <form noValidate className="flex flex-col gap-5" onSubmit={(event) => { event.preventDefault(); use(); }}>
          <RadioGroup aria-label={t("noddo")} value={picked} onValueChange={(next) => setPicked(next as PolicyTemplateId)} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {templates.map(({ id, icon }) => (
              <label
                key={id}
                className={cn(
                  "relative flex cursor-pointer flex-col rounded-panel border p-4.5 has-[:focus-visible]:shadow-focus",
                  picked === id ? "border-accent bg-accent-subtle" : "border-divider bg-card",
                )}
              >
                <RadioGroupItem value={id} aria-label={t(`${id}.title`)} className="sr-only" />
                <span aria-hidden className={cn("grid size-9 place-items-center rounded-control text-accent-text", picked === id ? "bg-card" : "bg-accent-subtle")}>
                  <Icon icon={icon} size="md" />
                </span>
                <span className="mt-3 text-record font-semibold text-primary">{t(`${id}.title`)}</span>
                <span className="mt-1 text-label font-normal text-tertiary">{t(`${id}.text`)}</span>
                <span className="mt-3 flex flex-col gap-1">
                  {LINES.map((line) => (
                    <span key={line} className="flex gap-2 text-label font-normal text-secondary">
                      <Icon icon={Tick02Icon} size="sm" className="mt-0.5 shrink-0 text-accent-text" />
                      {t(`${id}.${line}`)}
                    </span>
                  ))}
                </span>
              </label>
            ))}
          </RadioGroup>
          <p className="text-hint text-tertiary">{t("hint")}</p>
          <DialogFooter><Button type="submit">{t("use")}</Button></DialogFooter>
        </form>
      ) : undefined}
    />
  );
};

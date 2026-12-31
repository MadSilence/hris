"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import {
  COMPANY_EXPORT_PERIODS,
  type CompanyExportFormat,
  type CompanyExportPeriod,
  type CompanyExportSection,
} from "@/api/modules/companyExport/dto";
import { FilterPopover } from "@/components/audience/FilterPopover";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Dialog, DialogCancel, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { FormError } from "@/components/feedback/FormError";
import { useUserFields } from "@/components/hooks/useUserFields";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { messageForError } from "@/lib/errors/errorMessages";
import { showSuccess } from "@/lib/errors/errorToast";
import type { FilterDTO } from "@/models/user/fields";
import { useCompanyExportPeople, useCreateCompanyExport } from "./useCompanyExports";

/** Large or rarely wanted, so they are asked for. */
const LEFT_OUT: readonly CompanyExportSection[] = ["TIMESHEETS", "ROLES"];
/** The parts that hold a record per person. */
const ABOUT_PEOPLE: readonly CompanyExportSection[] = ["PEOPLE", "LEAVE", "TIMESHEETS", "ROLES"];
const DATED: readonly CompanyExportSection[] = ["LEAVE", "TIMESHEETS"];

/** Mounted while open. `sections`: what the reader may export. */
export const NewExportDialog: React.FC<{ sections: CompanyExportSection[]; onClose: () => void }> = ({ sections, onClose }) => {
  const t = useTranslations("companyExport");
  const tCommon = useTranslations("common");
  const ids = React.useId();
  const fields = useUserFields();
  const [chosen, setChosen] = React.useState<CompanyExportSection[]>(() => {
    const usual = sections.filter((section) => !LEFT_OUT.includes(section));
    return usual.length > 0 ? usual : sections;
  });
  const [filters, setFilters] = React.useState<FilterDTO[]>([]);
  const [period, setPeriod] = React.useState<CompanyExportPeriod>("THIS_YEAR");
  const [format, setFormat] = React.useState<CompanyExportFormat>("xlsx");
  const [nothingChosen, setNothingChosen] = React.useState(false);
  const [touched, setTouched] = React.useState(false);
  const people = useCompanyExportPeople(filters);
  const create = useCreateCompanyExport();

  const aboutPeople = chosen.some((section) => ABOUT_PEOPLE.includes(section));
  const dated = chosen.some((section) => DATED.includes(section));

  const toggle = (section: CompanyExportSection) => {
    setTouched(true);
    setNothingChosen(false);
    setChosen((before) => (before.includes(section) ? before.filter((one) => one !== section) : [...before, section]));
  };
  const close = () => {
    if (!create.isPending) onClose();
  };
  const submit = () => {
    if (chosen.length === 0) {
      setNothingChosen(true);
      return;
    }
    create.mutate(
      { sections: sections.filter((section) => chosen.includes(section)), filters: aboutPeople ? filters : [], period, format },
      {
        onSuccess: () => {
          onClose();
          showSuccess(t("window.started"));
        },
      },
    );
  };

  const count = people.data?.count;
  const howMany = count === undefined ? null : tCommon("people.count", { count });

  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent unsaved={touched || filters.length > 0} frame="simple" className="p-7 sm:max-w-[720px]" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{t("new")}</DialogTitle>
        </DialogHeader>

        <div className="mt-5 flex flex-col gap-5">
          <div role="group" aria-labelledby={`${ids}-what`}>
            <p id={`${ids}-what`} className="text-label text-primary">{t("what")}</p>
            <div className="mt-1 grid gap-x-7 sm:grid-cols-2">
              {sections.map((section) => (
                <label key={section} className="flex h-[34px] cursor-pointer items-center gap-2.5 text-body font-medium text-primary">
                  <Checkbox checked={chosen.includes(section)} onCheckedChange={() => toggle(section)} />
                  {t(`sections.${section}`)}
                </label>
              ))}
            </div>
            <FormError message={nothingChosen ? t("window.nothingChosen") : null} />
          </div>

          {aboutPeople && (
            <div role="group" aria-labelledby={`${ids}-who`}>
              <p id={`${ids}-who`} className="text-label text-primary">{t("who")}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <FilterPopover
                  size="sm"
                  fields={fields.data ?? []}
                  isLoadingFields={fields.isLoading}
                  value={filters}
                  onChange={setFilters}
                />
                <span role="status" className="ml-1 text-body text-secondary tabular-nums">
                  {filters.length > 0 ? howMany : howMany ? t("window.everyoneCount", { people: howMany }) : t("everyone")}
                </span>
              </div>
            </div>
          )}

          {dated && (
            <div>
              <label htmlFor={`${ids}-period`} className="text-label text-primary">{t("window.period")}</label>
              <SearchableSelect
                id={`${ids}-period`}
                className="mt-2 sm:w-[332px]"
                options={COMPANY_EXPORT_PERIODS.map((one) => ({ value: one, label: t(`periods.${one}`) }))}
                value={period}
                onChange={(next) => next && setPeriod(next as CompanyExportPeriod)}
                clearable={false}
              />
            </div>
          )}

          <div>
            <p className="mb-2 text-label text-primary">{t("window.format")}</p>
            <SegmentedControl<CompanyExportFormat>
              aria-label={t("window.format")}
              value={format}
              onChange={setFormat}
              options={[
                { value: "xlsx", label: t("window.excel") },
                { value: "csv", label: t("window.csv") },
              ]}
            />
          </div>
        </div>

        <FormError message={create.error ? messageForError(create.error) : null} className="mt-4" />
        <DialogFooter className="mt-8">
          <DialogCancel disabled={create.isPending} onClick={close} />
          <Button type="button" loading={create.isPending} onClick={submit}>{tCommon("actions.export")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

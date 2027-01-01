"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Calendar03Icon, Cancel01Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { AudienceBuilder } from "@/components/audience/AudienceBuilder";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Combobox } from "@/components/ui/Combobox";
import { DateRangePicker } from "@/components/ui/DatePicker";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useUserFields } from "@/components/hooks/useUserFields";
import type { ReportDefinition } from "@/api/modules/reports/dto";
import type { ChartKind } from "../charts";
import { ChartPicker } from "./ChartPicker";
import { DatePresetMenu } from "./DatePresetMenu";
import {
  aggregatesFor,
  measureOptions,
  splitOptions,
  type EditorDataset,
  type MeasureOption,
  type SplitOption,
} from "./editorCatalogue";
import {
  COMPARE_PRESETS,
  DAY_PRESETS,
  PERIOD_PRESETS,
  aboutCalendars,
  isList,
  needsPeriod,
  overPeriod,
  type AsWritten,
  type ComparePreset,
  type DayPreset,
  type EditorSettings,
  type MeasureChoice,
  type MeasureFacts,
  type PeriodPreset,
  type SplitChoice,
} from "./editorModel";
import type { EditorWords } from "./useEditorWords";

const NOTHING = "__nothing";

const measureKey = (m: Pick<MeasureChoice, "dataset" | "id" | "field">) => `${m.dataset}|${m.field ? `field:${m.field}` : m.id}`;
const splitKey = (s: SplitChoice | SplitOption) => (s.kind === "TIME" ? `time:${s.step}` : `field:${s.field}`);

/** A setting: its label above, 16 between settings. */
const Setting: React.FC<{ id: string; label: string; children: React.ReactNode }> = ({ id, label, children }) => (
  <div className="flex flex-col gap-2">
    <span id={id} className="text-label text-primary">
      {label}
    </span>
    {children}
  </div>
);

export type SettingsChange = (next: EditorSettings) => void;

/**
 * Settings: What to count · Split by (and a second split) · People · When · Compare with · Chart — every setting
 * visible at once. Each change redraws the report on the right at once.
 */
export const EditorSettingsPanel: React.FC<{
  settings: EditorSettings;
  facts: MeasureFacts | null;
  datasets: EditorDataset[];
  charts: ChartKind[];
  chart: ChartKind | null;
  words: EditorWords;
  today: string;
  onMeasure: (measure: MeasureChoice) => void;
  onChange: SettingsChange;
  /** The report as it was opened: a list is changed as a list. */
  base?: ReportDefinition | null;
}> = ({ settings, facts, datasets, charts, chart, words, today, onMeasure, onChange, base = null }) => {
  const t = useTranslations("reportEditor");
  const ids = React.useId();
  const userFields = useUserFields();
  const groups = React.useMemo(() => measureOptions(datasets), [datasets]);
  const allMeasures = groups.flatMap((g) => g.options);
  const dataset = datasets.find((d) => d.dataset === (settings.measure?.dataset ?? "PEOPLE"));
  const calendars = aboutCalendars(settings.measure);
  const period = overPeriod(settings);
  const splits = splitOptions(dataset, { measureId: settings.measure?.id ?? null, period });
  const flatSplits = splits.flatMap((g) => g.options);
  const ownField = settings.measure?.field ? dataset?.fields.find((f) => f.id === settings.measure?.field) : undefined;
  const listing = isList(base) && !settings.measure;
  const written = words.asWritten(settings, today);
  const periodOnly = needsPeriod(settings.measure, facts);
  const canThenBy = settings.split?.kind === "FIELD" && settings.split.field !== "sys:person" && !period;
  const [thenOpen, setThenOpen] = React.useState(settings.thenBy !== null);
  const set = (patch: Partial<EditorSettings>) => onChange({ ...settings, ...patch });

  const labelOfOption = (o: MeasureOption) => (o.field ? o.fieldLabel ?? o.field : words.measureName({ dataset: o.dataset, id: o.id }));
  const labelOfSplit = (o: SplitOption) => (o.kind === "TIME" ? t(`time.${o.step}`) : o.key ? t(`fields.${o.key}`) : o.label ?? o.field);

  const pickMeasure = (key: string) => {
    const option = allMeasures.find((o) => measureKey(o) === key);
    if (option) onMeasure({ dataset: option.dataset, id: option.id, ...(option.field ? { field: option.field } : {}) });
  };

  const pickSplit = (key: string, which: "split" | "thenBy") => {
    if (key === NOTHING) {
      set(which === "split" ? { split: null, thenBy: null } : { thenBy: null });
      if (which === "thenBy") setThenOpen(false);
      return;
    }
    const option = flatSplits.find((o) => splitKey(o) === key);
    if (!option) return;
    const choice: SplitChoice =
      option.kind === "TIME" ? { kind: "TIME", step: option.step } : { kind: "FIELD", field: option.field, ...(option.bucket ? { bucket: option.bucket } : {}) };
    if (which === "split") set({ split: choice, thenBy: choice.kind === "FIELD" && choice.field !== settings.thenBy?.field ? settings.thenBy : null });
    else if (choice.kind === "FIELD") set({ thenBy: choice });
  };

  const splitSelect = (which: "split" | "thenBy") => {
    const value = which === "split" ? settings.split : settings.thenBy;
    const shown = which === "thenBy"
      ? splits
          .filter((g) => g.group !== "TIME")
          .map((g) => ({ ...g, options: g.options.filter((o) => o.kind === "FIELD" && o.field !== "sys:person" && splitKey(o) !== (settings.split && splitKey(settings.split))) }))
          .filter((g) => g.options.length > 0)
      : splits;
    return (
      <Combobox
        aria-labelledby={`${ids}-${which === "thenBy" ? "then" : "split"}`}
        options={[
          ...shown.flatMap((g) => g.options.map((o) => ({ value: splitKey(o), label: labelOfSplit(o), group: t(`groups.${g.group}`) }))),
          { value: NOTHING, label: t("settings.nothing"), special: true },
        ]}
        value={value ? splitKey(value) : NOTHING}
        onChange={(key) => key && pickSplit(key, which)}
        displayLabel={value ? words.splitName(value) : undefined}
        findLabel={t("settings.findSplit")}
        clearable={false}
      />
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <Setting id={`${ids}-what`} label={t("settings.whatToCount")}>
        <SearchableSelect
          aria-label={t("settings.whatToCount")}
          options={groups.flatMap((g) =>
            g.options.map((o) => ({ value: measureKey(o), label: labelOfOption(o), group: t(`groups.${g.group}`) })),
          )}
          value={settings.measure ? measureKey(settings.measure) : null}
          onChange={(key) => key && pickMeasure(key)}
          placeholder={t("settings.pick")}
          displayLabel={listing ? t(base?.shape === "TABLE" ? "settings.listOfPeople" : "settings.listOfChanges") : undefined}
          findLabel={t("settings.findMeasure")}
          clearable={false}
          className="w-full"
        />
      </Setting>

      {ownField && settings.measure ? (
        <Setting id={`${ids}-counted`} label={t("settings.countedAs")}>
          <Combobox
            aria-labelledby={`${ids}-counted`}
            options={aggregatesFor(ownField).map((id) => ({ value: id, label: t(`aggregates.${id}`) }))}
            value={settings.measure.id}
            onChange={(id) => id && settings.measure && onMeasure({ ...settings.measure, id })}
            findLabel={t("settings.findCountedAs")}
            clearable={false}
          />
        </Setting>
      ) : null}

      {listing ? null : <Setting id={`${ids}-split`} label={t("settings.splitBy")}>
        {splitSelect("split")}
        {canThenBy && !thenOpen ? (
          <button
            type="button"
            onClick={() => setThenOpen(true)}
            className="inline-flex items-center gap-1 self-start text-label text-accent-text underline-offset-4 hover:underline"
          >
            <Icon icon={PlusSignIcon} size="sm" />
            {t("settings.addSecondSplit")}
          </button>
        ) : null}
      </Setting>}

      {canThenBy && thenOpen ? (
        <Setting id={`${ids}-then`} label={t("settings.thenBy")}>
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">{splitSelect("thenBy")}</div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={t("settings.removeSecondSplit")}
              onClick={() => {
                set({ thenBy: null });
                setThenOpen(false);
              }}
            >
              <Icon icon={Cancel01Icon} size="sm" />
            </Button>
          </div>
        </Setting>
      ) : null}

      {calendars ? null : (
        <>
          <Setting id={`${ids}-people`} label={t("settings.people")}>
            <Combobox
              aria-labelledby={`${ids}-people`}
              options={[
                { value: "EVERYONE", label: t("settings.everyone") },
                { value: "SOME", label: t("settings.somePeople") },
              ]}
              value={settings.people.some ? "SOME" : "EVERYONE"}
              onChange={(v) => v && set({ people: { ...settings.people, some: v === "SOME" } })}
              findLabel={t("settings.findPeople")}
              clearable={false}
            />
            {settings.people.some ? (
              <AudienceBuilder
                layout="stacked"
                subUnits={false}
                fields={userFields.data}
                isLoadingFields={userFields.isLoading}
                value={settings.people.filters}
                onChange={(filters) => set({ people: { ...settings.people, filters } })}
              />
            ) : null}
          </Setting>

          <Setting id={`${ids}-when`} label={t("settings.when")}>
            {periodOnly || listing ? null : (
              <SegmentedControl<"DAY" | "PERIOD">
                aria-labelledby={`${ids}-when`}
                value={settings.when.kind}
                onChange={(kind) =>
                  set({
                    when: { ...settings.when, kind },
                    thenBy: kind === "PERIOD" ? null : settings.thenBy,
                    split: kind === "DAY" && settings.split?.kind === "TIME" ? null : settings.split,
                  })
                }
                options={[
                  { value: "DAY", label: t("settings.oneDay") },
                  { value: "PERIOD", label: t("settings.aPeriod") },
                ]}
              />
            )}
            {period ? (
              <>
                <SearchableSelect
                  aria-label={t("settings.period")}
                  options={[
                    ...(written.period ? [{ value: "AS_WRITTEN", label: written.period }] : []),
                    ...PERIOD_PRESETS.filter((p) => p !== "RANGE").map((p) => ({ value: p, label: t(`periods.${p}`) })),
                    {
                      value: "RANGE",
                      label: t("periods.RANGE"),
                      icon: <Icon icon={Calendar03Icon} size="sm" className="shrink-0 text-tertiary" />,
                      special: true,
                    },
                  ]}
                  value={settings.when.period}
                  onChange={(p) => p && set({ when: { ...settings.when, period: p as PeriodPreset | AsWritten } })}
                  findLabel={t("settings.findPeriod")}
                  clearable={false}
                />
                {settings.when.period === "RANGE" ? (
                  <DateRangePicker
                    value={settings.when.range}
                    onChange={(range) => set({ when: { ...settings.when, range } })}
                    clearable={false}
                    ariaLabel={t("periods.RANGE")}
                  />
                ) : null}
              </>
            ) : (
              <>
                <DatePresetMenu<DayPreset | AsWritten>
                  label={t("settings.date")}
                  presets={[
                    ...(written.day ? [{ value: "AS_WRITTEN" as const, label: written.day }] : []),
                    ...DAY_PRESETS.filter((d) => d !== "DATE").map((d) => ({ value: d, label: t(`days.${d}`) })),
                  ]}
                  value={settings.when.day}
                  dateValue="DATE"
                  date={settings.when.date}
                  pickLabel={t("pickDate")}
                  max={today}
                  onPreset={(day) => set({ when: { ...settings.when, day } })}
                  onDate={(date) => set({ when: { ...settings.when, day: "DATE", date } })}
                />
              </>
            )}
          </Setting>

          {listing ? null : <Setting id={`${ids}-compare`} label={t("settings.compareWith")}>
            <DatePresetMenu<ComparePreset | AsWritten>
              label={t("settings.compareWith")}
              presets={[
                ...(written.compare ? [{ value: "AS_WRITTEN" as const, label: written.compare }] : []),
                ...COMPARE_PRESETS.filter((p) => p !== "DATE" && p !== "NONE").map((p) => ({ value: p, label: t(`compare.${p}`) })),
              ]}
              after={[{ value: "NONE", label: t("compare.NONE") }]}
              value={settings.compare.preset}
              dateValue="DATE"
              date={settings.compare.date}
              pickLabel={t("pickDate")}
              max={today}
              onPreset={(preset) => set({ compare: { ...settings.compare, preset } })}
              onDate={(date) => set({ compare: { ...settings.compare, preset: "DATE", date } })}
            />
          </Setting>}
        </>
      )}

      {charts.length > 0 && !listing ? (
        <Setting id={`${ids}-chart`} label={t("settings.chart")}>
          <ChartPicker charts={charts} value={chart} labelledBy={`${ids}-chart`} onChange={(next) => set({ chart: next })} />
        </Setting>
      ) : null}
    </div>
  );
};

"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Calendar03Icon, Cancel01Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { AudienceBuilder } from "@/components/audience/AudienceBuilder";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/desact/select";
import { DatePicker, DateRangePicker } from "@/components/ui/DatePicker";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useUserFields } from "@/components/modules/organization/hooks/useUserFields";
import type { ChartKind } from "../charts";
import { ChartPicker } from "./ChartPicker";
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
  needsPeriod,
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

/** The lists never grow past 400; a longer one scrolls inside its menu. */
const LIST = "max-h-[400px]";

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
}> = ({ settings, facts, datasets, charts, chart, words, today, onMeasure, onChange }) => {
  const t = useTranslations("reportEditor");
  const ids = React.useId();
  const userFields = useUserFields();
  const groups = React.useMemo(() => measureOptions(datasets), [datasets]);
  const allMeasures = groups.flatMap((g) => g.options);
  const dataset = datasets.find((d) => d.dataset === (settings.measure?.dataset ?? "PEOPLE"));
  const period = settings.when.kind === "PERIOD";
  const splits = splitOptions(dataset, { measureId: settings.measure?.id ?? null, period });
  const flatSplits = splits.flatMap((g) => g.options);
  const ownField = settings.measure?.field ? dataset?.fields.find((f) => f.id === settings.measure?.field) : undefined;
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
      <Select value={value ? splitKey(value) : NOTHING} onValueChange={(key) => pickSplit(key, which)}>
        <SelectTrigger aria-labelledby={`${ids}-${which === "thenBy" ? "then" : "split"}`} className="w-full">
          <SelectValue>{value ? words.splitName(value) : t("settings.nothing")}</SelectValue>
        </SelectTrigger>
        <SelectContent className={LIST}>
          {shown.map((g) => (
            <SelectGroup key={g.group}>
              <SelectLabel>{t(`groups.${g.group}`)}</SelectLabel>
              {g.options.map((o) => (
                <SelectItem key={splitKey(o)} value={splitKey(o)}>
                  {labelOfSplit(o)}
                </SelectItem>
              ))}
            </SelectGroup>
          ))}
          <SelectSeparator />
          <SelectItem value={NOTHING}>{t("settings.nothing")}</SelectItem>
        </SelectContent>
      </Select>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <Setting id={`${ids}-what`} label={t("settings.whatToCount")}>
        <Select value={settings.measure ? measureKey(settings.measure) : ""} onValueChange={pickMeasure}>
          <SelectTrigger aria-labelledby={`${ids}-what`} className="w-full">
            <SelectValue placeholder={t("settings.pick")}>
              {settings.measure ? (settings.measure.field ? ownField?.label ?? settings.measure.field : words.measureName(settings.measure)) : null}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className={LIST}>
            {groups.map((g) => (
              <SelectGroup key={g.group}>
                <SelectLabel>{t(`groups.${g.group}`)}</SelectLabel>
                {g.options.map((o) => (
                  <SelectItem key={measureKey(o)} value={measureKey(o)}>
                    {labelOfOption(o)}
                  </SelectItem>
                ))}
              </SelectGroup>
            ))}
          </SelectContent>
        </Select>
      </Setting>

      {ownField && settings.measure ? (
        <Setting id={`${ids}-counted`} label={t("settings.countedAs")}>
          <Select
            value={settings.measure.id}
            onValueChange={(id) => settings.measure && onMeasure({ ...settings.measure, id })}
          >
            <SelectTrigger aria-labelledby={`${ids}-counted`} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {aggregatesFor(ownField).map((id) => (
                <SelectItem key={id} value={id}>
                  {t(`aggregates.${id}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Setting>
      ) : null}

      <Setting id={`${ids}-split`} label={t("settings.splitBy")}>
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
      </Setting>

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

      <Setting id={`${ids}-people`} label={t("settings.people")}>
        <Select
          value={settings.people.some ? "SOME" : "EVERYONE"}
          onValueChange={(v) => set({ people: { ...settings.people, some: v === "SOME" } })}
        >
          <SelectTrigger aria-labelledby={`${ids}-people`} className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="EVERYONE">{t("settings.everyone")}</SelectItem>
            <SelectItem value="SOME">{t("settings.somePeople")}</SelectItem>
          </SelectContent>
        </Select>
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
        {periodOnly ? null : (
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
            <Select
              value={settings.when.period}
              onValueChange={(p) => set({ when: { ...settings.when, period: p as PeriodPreset } })}
            >
              <SelectTrigger aria-label={t("settings.period")} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className={LIST}>
                {PERIOD_PRESETS.filter((p) => p !== "RANGE").map((p) => (
                  <SelectItem key={p} value={p}>
                    {t(`periods.${p}`)}
                  </SelectItem>
                ))}
                <SelectSeparator />
                <SelectItem value="RANGE">
                  <Icon icon={Calendar03Icon} size="sm" />
                  {t("periods.RANGE")}
                </SelectItem>
              </SelectContent>
            </Select>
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
            <Select value={settings.when.day} onValueChange={(d) => set({ when: { ...settings.when, day: d as DayPreset } })}>
              <SelectTrigger aria-label={t("settings.date")} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className={LIST}>
                {DAY_PRESETS.filter((d) => d !== "DATE").map((d) => (
                  <SelectItem key={d} value={d}>
                    {t(`days.${d}`)}
                  </SelectItem>
                ))}
                <SelectSeparator />
                <SelectItem value="DATE">
                  <Icon icon={Calendar03Icon} size="sm" />
                  {t("days.DATE")}
                </SelectItem>
              </SelectContent>
            </Select>
            {settings.when.day === "DATE" ? (
              <DatePicker
                value={settings.when.date}
                onChange={(date) => date && set({ when: { ...settings.when, date } })}
                max={today}
                clearable={false}
                ariaLabel={t("days.DATE")}
              />
            ) : null}
          </>
        )}
      </Setting>

      <Setting id={`${ids}-compare`} label={t("settings.compareWith")}>
        <Select
          value={settings.compare.preset}
          onValueChange={(p) => set({ compare: { ...settings.compare, preset: p as ComparePreset } })}
        >
          <SelectTrigger aria-labelledby={`${ids}-compare`} className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {COMPARE_PRESETS.filter((p) => p !== "DATE" && p !== "NONE").map((p) => (
              <SelectItem key={p} value={p}>
                {t(`compare.${p}`)}
              </SelectItem>
            ))}
            <SelectSeparator />
            <SelectItem value="DATE">
              <Icon icon={Calendar03Icon} size="sm" />
              {t("compare.DATE")}
            </SelectItem>
            <SelectSeparator />
            <SelectItem value="NONE">{t("compare.NONE")}</SelectItem>
          </SelectContent>
        </Select>
        {settings.compare.preset === "DATE" ? (
          <DatePicker
            value={settings.compare.date}
            onChange={(date) => date && set({ compare: { ...settings.compare, date } })}
            max={today}
            clearable={false}
            ariaLabel={t("compare.DATE")}
          />
        ) : null}
      </Setting>

      {charts.length > 0 ? (
        <Setting id={`${ids}-chart`} label={t("settings.chart")}>
          <ChartPicker charts={charts} value={chart} labelledBy={`${ids}-chart`} onChange={(next) => set({ chart: next })} />
        </Setting>
      ) : null}
    </div>
  );
};

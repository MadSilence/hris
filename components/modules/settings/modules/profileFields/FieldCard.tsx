"use client";

import * as React from "react";
import { Copy01Icon, Delete02Icon, ViewIcon, ViewOffIcon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Input } from "@/components/desact/input";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import type { SortableApi } from "@/components/utils/SortableRow";
import { useAllowedCurrencies } from "@/components/modules/currencies/hooks";
import { useDisplayLanguage } from "@/lib/date";
import { AttributeType, isUniqueType } from "@/models/attribute";
import { getCatalogOptions } from "@/models/attribute/managedCatalogs";
import { withType, type DraftField, type Problem } from "./draft";
import { useFieldLook } from "./fieldKinds";
import { MoreSettings, OpenCard, SwitchLine } from "./OpenCard";
import { OptionsEditor } from "./OptionsEditor";
import { FootAction, SubFieldsEditor } from "./SubFields";

const DECIMALS = [0, 1, 2, 3, 4];
const MOST_PICKS = 20;

const Setting: React.FC<{ label: string; htmlFor: string; children: React.ReactNode; className?: string }> = ({ label, htmlFor, children, className }) => (
  <div className={className}>
    <label htmlFor={htmlFor} className="mb-1.5 block text-label text-primary">{label}</label>
    {children}
  </div>
);

/** An opened field: what can be set on it, by its kind. */
export const FieldCard: React.FC<{
  field: DraftField;
  /** The whole section is sensitive, so the field is whatever it says itself. */
  sectionSensitive: boolean;
  sortable?: SortableApi;
  problem?: Problem;
  onChange: (part: Partial<DraftField>) => void;
  onDuplicate: () => void;
  /** Absent where the reader may not delete it. */
  onDelete?: () => void;
  onClose: () => void;
}> = ({ field, sectionSensitive, sortable, problem, onChange, onDuplicate, onDelete, onClose }) => {
  const t = useTranslations("settings.profileFields");
  const tCommon = useTranslations("common");
  const id = React.useId();
  const { look } = useFieldLook();
  const error = problem ? t(`problems.${problem}`) : null;
  const own = !field.builtIn;
  const editsOptions = (own && (field.type === AttributeType.SELECT || field.type === AttributeType.MULTI_SELECT)) || field.systemKey === "SKILLS";

  const note = () => {
    if (field.systemKey === "SKILLS") return t("notes.skills");
    if (own) return undefined;
    const probation = field.id === "sys:probation_end";
    if (field.hidden) return probation ? t("notes.hiddenProbation") : t("notes.hidden");
    if (!field.canHide) return field.canRequire ? t("notes.fixed") : t("notes.alwaysThere");
    return probation ? t("notes.canHideProbation") : t("notes.canHide");
  };

  const counts = (from: number) => Array.from({ length: MOST_PICKS }, (_, index) => ({ value: String(from + index), label: String(from + index) }));

  return (
    <OpenCard
      look={look(field)}
      sortable={sortable}
      type={field.type}
      onName={own ? (name) => onChange({ name }) : undefined}
      onType={field.id ? undefined : (type) => onChange(withType(field, type))}
      note={note()}
      error={error}
      required={field.required}
      onRequired={field.canRequire && field.systemKey !== "SKILLS" ? (required) => onChange({ required }) : undefined}
      onClose={onClose}
      actions={
        <>
          {own && <FootAction icon={Copy01Icon} label={tCommon("actions.duplicate")} onClick={onDuplicate} />}
          {own && onDelete && <FootAction icon={Delete02Icon} label={tCommon("actions.delete")} onClick={onDelete} />}
          {field.canHide && field.systemKey !== "SKILLS" && (
            <FootAction
              icon={field.hidden ? ViewOffIcon : ViewIcon}
              label={field.hidden ? t("show") : t("hide")}
              pressed={field.hidden}
              onClick={() => onChange({ hidden: !field.hidden })}
            />
          )}
        </>
      }
    >
      {(own || editsOptions) && (
        <>
          {editsOptions && <OptionsEditor options={field.options} invalid={Boolean(error)} onChange={(options) => onChange({ options })} />}
          {own && field.type === AttributeType.DOCUMENT && <p className="text-label font-normal text-tertiary">{t("documentHint")}</p>}
          {own && field.type === AttributeType.OBJECT && (
            <SubFieldsEditor fields={field.subFields} invalid={Boolean(error)} onChange={(subFields) => onChange({ subFields })} />
          )}
          {own && field.type === AttributeType.NUMBER && (
            <div className="grid max-w-[520px] grid-cols-2 gap-4">
              <Setting label={t("decimals")} htmlFor={`${id}-decimals`}>
                <SearchableSelect
                  id={`${id}-decimals`}
                  options={DECIMALS.map((one) => ({ value: String(one), label: one === 0 ? tCommon("values.none") : String(one) }))}
                  value={String(field.decScale ?? 0)}
                  onChange={(value) => onChange({ decScale: Number(value) || null })}
                  clearable={false}
                />
              </Setting>
              <Setting label={t("unit")} htmlFor={`${id}-unit`}>
                <Input id={`${id}-unit`} value={field.unit} maxLength={20} onChange={(event) => onChange({ unit: event.target.value })} />
              </Setting>
            </div>
          )}
          {own && field.type === AttributeType.MONEY && <CurrencySetting id={`${id}-currency`} value={field.currency} onChange={(currency) => onChange({ currency })} />}
          {own && (
            <MoreSettings>
              <SwitchLine
                label={t("sensitive")}
                hint={sectionSensitive ? t("sensitiveSectionHint") : t("sensitiveHint")}
                checked={field.sensitive || sectionSensitive}
                onChange={(sensitive) => !sectionSensitive && onChange({ sensitive })}
              />
              {field.type && isUniqueType(field.type) && (
                <SwitchLine label={t("unique")} hint={t("uniqueHint")} checked={field.isUnique} onChange={(isUnique) => onChange({ isUnique })} />
              )}
              {field.type === AttributeType.DATE && (
                <SwitchLine label={t("hideYear")} hint={t("hideYearHint")} checked={field.hideYear} onChange={(hideYear) => onChange({ hideYear })} />
              )}
              {field.type === AttributeType.MULTI_SELECT && (
                <div className="grid grid-cols-2 gap-4">
                  <Setting label={t("pickAtLeast")} htmlFor={`${id}-least`}>
                    <SearchableSelect
                      id={`${id}-least`}
                      options={[{ value: "0", label: tCommon("values.none") }, ...counts(1)]}
                      value={String(field.minSelect ?? 0)}
                      onChange={(value) => {
                        const minSelect = Number(value) || null;
                        onChange({ minSelect, ...(minSelect && field.maxSelect && field.maxSelect < minSelect && { maxSelect: minSelect }) });
                      }}
                      clearable={false}
                    />
                  </Setting>
                  <Setting label={t("pickAtMost")} htmlFor={`${id}-most`}>
                    <SearchableSelect
                      id={`${id}-most`}
                      options={[{ value: "0", label: t("noLimit") }, ...counts(Math.max(field.minSelect ?? 1, 1))]}
                      value={String(field.maxSelect ?? 0)}
                      onChange={(value) => onChange({ maxSelect: Number(value) || null })}
                      clearable={false}
                    />
                  </Setting>
                </div>
              )}
              <Setting label={t("hint")} htmlFor={`${id}-hint`} className="max-w-[420px]">
                <Input
                  id={`${id}-hint`}
                  value={field.hint}
                  maxLength={500}
                  placeholder={t("hintPlaceholder")}
                  onChange={(event) => onChange({ hint: event.target.value })}
                />
              </Setting>
            </MoreSettings>
          )}
        </>
      )}
    </OpenCard>
  );
};

const CurrencySetting: React.FC<{ id: string; value: string | null; onChange: (currency: string | null) => void }> = ({ id, value, onChange }) => {
  const t = useTranslations("settings.profileFields");
  const language = useDisplayLanguage();
  useAllowedCurrencies();
  return (
    <Setting label={t("currency")} htmlFor={id} className="max-w-[252px]">
      <SearchableSelect
        id={id}
        options={getCatalogOptions(AttributeType.CURRENCY, language)}
        value={value}
        onChange={onChange}
        placeholder={t("anyCurrency")}
      />
    </Setting>
  );
};

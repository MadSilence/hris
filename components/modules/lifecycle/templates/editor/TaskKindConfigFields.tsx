"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon, SquareLock02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { Checkbox } from "@/components/desact/checkbox";
import { RequiredLabel } from "@/components/ui/RequiredLabel";
import { useAttributeGroups } from "@/components/modules/settings/modules/attributes/hooks/AttributeGroup/useAttributeGroups";
import { useDocumentCategories } from "@/components/modules/organization/modules/profile/modules/personalDocuments/hooks/useDocumentCategories";
import type { Material, TaskKind } from "@/models/lifecycle";
import { MaterialsEditor } from "@/components/modules/lifecycle/shared/MaterialsEditor";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { Combobox } from "@/components/ui/Combobox";
import { FieldError } from "@/components/desact/field-error";
import { useDocumentTemplates } from "@/components/modules/signing/hooks/useDocumentsSection";
import type { DocumentTemplateDTO } from "@/api/modules/signing/dto";
import { QuestionnaireFormField } from "./QuestionnaireFormField";
import { useHandbook } from "@/components/modules/hub/hooks";

/** Field types the joiner's link page cannot show — the backend refuses them there too. */
const NOT_ON_LINK_PAGE = new Set(["PERSON", "REFERENCE", "OBJECT", "ADDRESS", "MONEY", "DOCUMENT"]);

type Props = {
  idPrefix: string;
  kind: TaskKind;
  /** The joiner does this task on their link page, before day one. */
  onLinkPage?: boolean;
  attributeIds: string[];
  /** FILL_FIELDS: the fields that cannot be taken off. */
  lockedAttributeIds?: string[];
  categoryId: string | null;
  materials: Material[];
  /** QUESTIONNAIRE: the form. */
  formId?: string | null;
  /** SIGN: the document template. */
  templateId?: string | null;
  disabled?: boolean;
  onChange: (patch: {
    attributeIds?: string[];
    categoryId?: string | null;
    materials?: Material[];
    formId?: string | null;
    templateId?: string | null;
  }) => void;
};

/**
 * What a task of each kind needs: which fields, which document category, whether a to-do requires a file,
 * the form a questionnaire sends — and the material any task may carry.
 * Shared by the template's side panel and a task added to a running process.
 */
export function TaskKindConfigFields(props: Props) {
  const { idPrefix, kind, materials, formId, disabled, onChange } = props;
  return (
    <div className="space-y-5">
      <KindFields {...props} />
      {kind === "QUESTIONNAIRE" && (
        <QuestionnaireFormField idPrefix={idPrefix} formId={formId ?? null} disabled={disabled} onChange={(id) => onChange({ formId: id })} />
      )}
      {/* A Sign task's material is its document: the block is not asked, unless the task already carries some. */}
      {(kind !== "SIGN" || materials.length > 0) && (
        <MaterialsEditor idPrefix={idPrefix} materials={materials} disabled={disabled} required={kind === "ACKNOWLEDGE"}
          onChange={(m) => onChange({ materials: m })} />
      )}
    </div>
  );
}

function KindFields({ idPrefix, kind, onLinkPage, attributeIds, lockedAttributeIds = [], categoryId, materials, templateId, disabled, onChange }: Props) {
  const t = useTranslations("lifecycle");
  // The attribute list is read through its sections: there is no flat `/attributes` list.
  const { data: groups } = useAttributeGroups();
  const { data: allCategories } = useDocumentCategories();
  // A category deleted with "keep" is picked by nobody again — but one already chosen stays readable.
  const categories = allCategories?.filter((c) => c.isActive || c.id === categoryId);
  const attributes = (groups ?? []).flatMap((g) => g.attributes ?? []);

  if (kind === "FILL_FIELDS") {
    return (
      <AskedFields
        fields={attributes}
        offered={attributes.filter((a) => !onLinkPage || !NOT_ON_LINK_PAGE.has(String(a.type)))}
        chosenIds={attributeIds}
        lockedIds={lockedAttributeIds}
        disabled={disabled}
        onChange={(ids) => onChange({ attributeIds: ids })}
      />
    );
  }

  if (kind === "DOCUMENT") {
    // No category: the person uploads a document — any — and it closes the task.
    return (
      <p className="text-hint text-tertiary">{t("kindConfig.documentHint")}</p>
    );
  }

  if (kind === "TODO") {
    const requires = categoryId !== null;
    return (
      <div className="space-y-1.5">
        <label className="flex items-center gap-2 text-body">
          <Checkbox
            checked={requires}
            disabled={disabled}
            onCheckedChange={(on) => onChange({ categoryId: on ? (categories ?? [])[0]?.id ?? "" : null })}
          />
          {t("kindConfig.requiresFile")}
        </label>
        {requires && (
          <>
            <SearchableSelect
              id={`${idPrefix}-category`}
              aria-label={t("kindConfig.category")}
              options={(categories ?? []).map((c) => ({ value: c.id, label: c.name }))}
              value={categoryId || null}
              onChange={(v) => onChange({ categoryId: v ?? "" })}
              placeholder={t("kindConfig.categoryPlaceholder")}
              disabled={disabled}
            />
            {categories !== undefined && categories.length === 0 && (
              <p className="text-hint text-tertiary">{t("kindConfig.noCategories")}</p>
            )}
            <p className="text-hint text-tertiary">{t("kindConfig.fileHint")}</p>
          </>
        )}
      </div>
    );
  }

  if (kind === "SIGN") return <SignTemplateField idPrefix={idPrefix} templateId={templateId ?? null} disabled={disabled}
    onChange={(id) => onChange({ templateId: id })} />;

  if (kind === "ACKNOWLEDGE") {
    return (
      <div className="space-y-5">
        <p className="text-hint text-tertiary">{t("kindConfig.acknowledgeHint")}</p>
        <HandbookPageField idPrefix={idPrefix} materials={materials} disabled={disabled}
          onChange={(m) => onChange({ materials: m })} />
      </div>
    );
  }

  return null;
}

type Field = { id: string; name: string };

/** The fields a task asks for, as chips; one the company cannot do without wears a lock in place of its cross. */
function AskedFields({ fields, offered, chosenIds, lockedIds, disabled, onChange }: {
  /** Every field, so that a chosen one is named even where it can no longer be offered. */
  fields: Field[];
  offered: Field[];
  chosenIds: string[];
  lockedIds: string[];
  disabled?: boolean;
  onChange: (ids: string[]) => void;
}) {
  const t = useTranslations("lifecycle");
  const [picking, setPicking] = React.useState(false);
  const byId = new Map(fields.map((f) => [f.id, f]));
  const chosen = chosenIds.flatMap((id) => byId.get(id) ?? []);
  const free = offered.filter((f) => !chosenIds.includes(f.id));
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-[132px_1fr] items-start gap-3">
        <span className="pt-1.5 text-label font-medium text-secondary">{t("kindConfig.fields")}</span>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {chosen.map((field) => (
            <span key={field.id} className="inline-flex h-7 items-center gap-1 rounded-pill bg-mist pr-1 pl-2.5 text-label text-primary">
              {field.name}
              {lockedIds.includes(field.id) ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span tabIndex={0} role="img" aria-label={t("kindConfig.lockedField", { name: field.name })}
                      className="grid size-5 place-items-center rounded-pill text-tertiary outline-none focus-visible:shadow-focus">
                      <Icon icon={SquareLock02Icon} size="sm" className="size-3.5" />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>{t("kindConfig.fieldLocked")}</TooltipContent>
                </Tooltip>
              ) : !disabled && (
                <button type="button" aria-label={t("kindConfig.removeField", { name: field.name })}
                  onClick={() => onChange(chosenIds.filter((id) => id !== field.id))}
                  className="grid size-5 place-items-center rounded-pill text-tertiary hover:bg-subtle hover:text-primary">
                  <Icon icon={Cancel01Icon} size="sm" className="size-3" />
                </button>
              )}
            </span>
          ))}
          {!disabled && (
            <Popover open={picking} onOpenChange={setPicking}>
              <PopoverTrigger asChild>
                <Button type="button" variant="ghost" size="sm" glyph="add" className="text-accent-text">
                  {t("kindConfig.addField")}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-80 p-1">
                {free.length === 0 ? (
                  <p className="px-2.5 py-2 text-hint text-tertiary">
                    {offered.length === 0 ? t("kindConfig.noFields") : t("kindConfig.allFieldsAdded")}
                  </p>
                ) : (
                  <ul className="max-h-64 overflow-y-auto">
                    {free.map((field) => (
                      <li key={field.id}>
                        <button type="button"
                          onClick={() => { onChange([...chosenIds, field.id]); setPicking(false); }}
                          className="w-full rounded-control px-2.5 py-1.5 text-left text-body text-primary hover:bg-subtle">
                          {field.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </PopoverContent>
            </Popover>
          )}
        </div>
      </div>
      <p className="text-hint text-tertiary">{t("kindConfig.fieldsHint")}</p>
    </div>
  );
}

/**
 * Who signs a template, in its steps: "The person, then their manager" in a dropdown
 * option, and "The person signs, then their manager." under the chosen one. People of one step are joined by "and".
 */
export function useSignersText() {
  const t = useTranslations("lifecycle");
  const stepsOf = (template: Pick<DocumentTemplateDTO, "signers">, first: "signerKind" | "signerKindFirst") => {
    const byOrder = new Map<number, string[]>();
    const sorted = [...template.signers].sort((a, b) => (a.order ?? 1) - (b.order ?? 1));
    sorted.forEach((s, i) => {
      const order = s.order ?? 1;
      const head = i === 0 || order === (sorted[0].order ?? 1);
      const form = head ? first : "signerKindMid";
      const name = s.label?.trim() ? s.label : t(`kindConfig.${form}.${s.kind}`);
      byOrder.set(order, [...(byOrder.get(order) ?? []), name]);
    });
    return [...byOrder.values()].map((names) => names.join(t("kindConfig.andJoin")));
  };
  return Object.assign(
    (template: Pick<DocumentTemplateDTO, "signers">) => stepsOf(template, "signerKind").join(t("kindConfig.thenJoin")),
    {
      sentence: (template: Pick<DocumentTemplateDTO, "signers">) => {
        const [first, ...rest] = stepsOf(template, "signerKindFirst");
        if (!first) return "";
        return rest.length
          ? t("kindConfig.signsThen", { first, rest: rest.join(t("kindConfig.thenJoin")) })
          : t("kindConfig.signsSentence", { first });
      },
    },
  );
}

/**
 * The Sign task's document: one template, searchable, each option with who signs; who signs is the template's, so
 * nothing else is asked. With no templates yet the list says so (no link to the templates editor yet).
 */
export function SignTemplateField({ idPrefix, templateId, disabled, onChange, error }: {
  idPrefix: string;
  templateId: string | null;
  disabled?: boolean;
  onChange: (templateId: string | null) => void;
  error?: string | null;
}) {
  const t = useTranslations("lifecycle");
  const { data: templates, isLoading } = useDocumentTemplates();
  const signersText = useSignersText();
  const chosen = (templates ?? []).find((x) => x.id === templateId) ?? null;
  const none = templates !== undefined && templates.filter((x) => x.isActive).length === 0;
  return (
    <div className="space-y-1.5">
      <RequiredLabel htmlFor={`${idPrefix}-template`} required>{t("kindConfig.document")}</RequiredLabel>
      <Combobox
        id={`${idPrefix}-template`}
        options={(templates ?? [])
          .filter((x) => x.isActive || x.id === templateId)
          .map((x) => ({ value: x.id, label: x.name, hint: signersText(x) }))}
        value={templateId}
        onChange={onChange}
        placeholder={isLoading ? t("kindConfig.loadingTemplates") : t("kindConfig.pickDocument")}
        emptyLabel={t("kindConfig.noDocumentMatch")}
        listState={none ? (
          <div className="flex flex-col gap-0.5 px-2.5 py-2">
            <span className="text-body font-medium text-primary">{t("kindConfig.noTemplatesTitle")}</span>
            <span className="text-hint text-tertiary">{t("kindConfig.noTemplatesBody")}</span>
          </div>
        ) : undefined}
        clearable={false}
        disabled={disabled}
        invalid={Boolean(error)}
      />
      <FieldError>{error}</FieldError>
      {chosen && !error && <p className="text-hint text-tertiary">{signersText.sentence(chosen)}</p>}
    </div>
  );
}

/**
 * A handbook page to read and agree to, on an acknowledgement: one of the hub's published pages, added to the task's
 * material. A page still being written is not offered.
 */
export function HandbookPageField({ idPrefix, materials, disabled, onChange }: {
  idPrefix: string;
  materials: Material[];
  disabled?: boolean;
  onChange: (materials: Material[]) => void;
}) {
  const t = useTranslations("lifecycle");
  const { data: handbook, isLoading } = useHandbook();
  const chosen = new Set(materials.filter((m) => m.type === "PAGE").map((m) => m.pageId));
  const pages = (handbook?.sections ?? []).flatMap((section) =>
    section.pages.filter((p) => !p.draft && !chosen.has(p.id)).map((p) => ({ value: p.id, label: p.title, hint: section.name })));
  return (
    <div className="space-y-1.5">
      <RequiredLabel htmlFor={`${idPrefix}-page`}>{t("templateEditor.handbookPage")}</RequiredLabel>
      <Combobox
        id={`${idPrefix}-page`}
        options={pages}
        value={null}
        onChange={(pageId) => {
          const page = pages.find((p) => p.value === pageId);
          if (page) onChange([...materials, { type: "PAGE", pageId: page.value, name: page.label }]);
        }}
        placeholder={isLoading ? t("templateEditor.loadingPages") : t("templateEditor.pickPage")}
        emptyLabel={t("templateEditor.noPageMatch")}
        clearable={false}
        disabled={disabled}
      />
    </div>
  );
}

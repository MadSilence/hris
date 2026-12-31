"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { RequiredMark } from "@/components/ui/RequiredLabel";
import { Cancel01Icon, FilterHorizontalIcon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { NodRing } from "@/components/desact/nod";
import { AudienceBuilder } from "@/components/audience/AudienceBuilder";
import { AppliedFilterChip } from "@/components/audience/AppliedFilterChips";
import { buildAudienceFields, type AudienceField } from "@/components/audience/fieldCatalog";
import { catalogGate } from "@/components/audience/peopleListFilter";
import { useFilterValueLabel } from "@/components/audience/hooks/useFilterValueLabel";
import { useAccess } from "@/components/auth/useAccess";
import { PeoplePicker } from "@/components/ui/PeoplePicker";
import { useUserFields } from "@/components/modules/organization/hooks/useUserFields";
import { canAccess } from "@/models/access";
import type { RecipientSpec } from "@/models/automations";
import type { AudiencePreview } from "@/models/forms";
import type { FieldDTO, FilterDTO } from "@/models/user/fields";
import { cn } from "@/lib/cn";
import { filterLabel, type SendDraft } from "./sendDraft";

type To = Pick<SendDraft, "everyone" | "userIds" | "filters">;

const PILL = "gap-1.5 rounded-pill pr-3.5 pl-3";

/** One condition as a chip, its words reported up so the Sent row can name the group. */
const FilterWordChip: React.FC<{
  filter: FilterDTO;
  field: AudienceField | null;
  dto: FieldDTO | null;
  onRemove: () => void;
  onWord: (word: string) => void;
}> = ({ filter, field, dto, onRemove, onWord }) => {
  const word = useFilterValueLabel(field, dto, filter);
  React.useEffect(() => onWord(word), [word, onWord]);
  return <AppliedFilterChip filter={filter} field={field} dto={dto} onRemove={onRemove} />;
};


/**
 * "To": the people field, Everyone, and Filter with the condition builder opening under the buttons. Everyone stands
 * alone; picking people or applying a filter replaces it.
 */
export const SendToField: React.FC<{
  value: To;
  onChange: (next: To) => void;
  onLabel: (label: string | null) => void;
  preview: Pick<AudiencePreview, "count" | "people"> | undefined;
  previewLoading: boolean;
  /** The count could not be read: said where the count goes. */
  previewError: string | null;
  onSeeWho: () => void;
  error: string | null;
  /** The buttons and the conditions under the field, for a narrow column. */
  stacked?: boolean;
  /** In place of "{n} people get the form", for something that is not a form. */
  countText?: React.ReactNode;
}> = ({ value, onChange, onLabel, preview, previewLoading, previewError, onSeeWho, error, stacked = false, countText }) => {
  const t = useTranslations("formsAnswers");
  const tCommon = useTranslations("common");
  const fields = useUserFields();
  const { access } = useAccess();
  const catalog = React.useMemo(
    () => buildAudienceFields(fields.data, catalogGate(false, (resource) => canAccess({ access, resource, action: "VIEW" }))),
    [fields.data, access],
  );
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [draftFilters, setDraftFilters] = React.useState<FilterDTO[]>(value.filters);
  // Re-seeding the builder drops a half-typed row; Reset re-seeds it empty.
  const [seed, setSeed] = React.useState(0);
  const [words, setWords] = React.useState<Record<string, string>>({});
  const fieldId = React.useId();
  const rowRef = React.useRef<HTMLDivElement>(null);
  const errorId = React.useId();

  const wordKey = (filter: FilterDTO, i: number) => `${i}:${JSON.stringify(filter)}`;
  const label = filterLabel(value.filters.map((f, i) => words[wordKey(f, i)]));
  React.useEffect(() => onLabel(label), [label, onLabel]);

  const reportWord = React.useCallback((key: string, word: string) => {
    setWords((prev) => (prev[key] === word ? prev : { ...prev, [key]: word }));
  }, []);

  const toggleFilter = () => {
    if (!filterOpen) {
      setDraftFilters(value.filters);
      setSeed((s) => s + 1);
    }
    setFilterOpen((o) => !o);
  };

  const people: RecipientSpec[] = value.userIds.map((userId) => ({ kind: "USER", userId }));
  const count = preview?.count;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={fieldId} className="text-label font-medium text-primary">
        {t("send.to")}<RequiredMark />
      </label>
      <div ref={rowRef} className={cn("flex items-start gap-2", stacked && "flex-wrap")}>
        <div className={cn("min-w-0 flex-1", stacked && "basis-full")}>
          {value.everyone ? (
            <div
              className={cn(
                "flex min-h-9 items-center gap-1.5 rounded-control border border-strong bg-card px-2 py-1",
                error && "border-danger shadow-focus",
              )}
            >
              <span className="inline-flex h-7 items-center gap-1.5 rounded-pill bg-mist pr-1.5 pl-2 text-label text-primary">
                <Icon icon={UserGroupIcon} size="sm" className="size-3.5 text-tertiary" />
                {t("send.everyone")}
                <button
                  type="button"
                  aria-label={t("send.removeEveryone")}
                  onClick={() => onChange({ ...value, everyone: false })}
                  className="inline-flex rounded-pill text-tertiary outline-none hover:text-secondary focus-visible:shadow-focus"
                >
                  <Icon icon={Cancel01Icon} size="sm" className="size-3.5" />
                </button>
              </span>
            </div>
          ) : (
            <PeoplePicker
              id={fieldId}
              aria-label={t("send.to")}
              placeholder={value.userIds.length === 0 ? t("send.addPeople") : undefined}
              chip="avatar"
              list="checklist"
              anchorRef={rowRef}
              invalid={Boolean(error)}
              catalog={{ recipientKinds: [], roles: [] }}
              value={people}
              onChange={(next) =>
                onChange({ ...value, everyone: false, userIds: next.filter((r) => r.kind === "USER" && r.userId).map((r) => r.userId as string) })
              }
            />
          )}
        </div>
        <Button
          type="button"
          variant="secondary"
          className={PILL}
          aria-pressed={value.everyone}
          onClick={() => {
            setFilterOpen(false);
            onChange({ everyone: true, userIds: [], filters: [] });
          }}
        >
          <Icon icon={UserGroupIcon} size="sm" />
          {t("send.everyone")}
        </Button>
        <Button type="button" variant="secondary" className={PILL} aria-expanded={filterOpen} onClick={toggleFilter}>
          <Icon icon={FilterHorizontalIcon} size="sm" />
          {t("send.filter")}
          {value.filters.length > 0 && (
            <span className="rounded-pill bg-mist px-1.5 text-hint font-semibold text-secondary">{value.filters.length}</span>
          )}
        </Button>
      </div>

      {filterOpen && (
        <div className="flex max-h-[360px] flex-col rounded-card border border-divider bg-card">
          <AudienceBuilder
            key={seed}
            fields={fields.data}
            isLoadingFields={fields.isLoading}
            value={draftFilters}
            onChange={setDraftFilters}
            layout={stacked ? "stacked" : "line"}
            actions={
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setDraftFilters([]);
                    setSeed((s) => s + 1);
                  }}
                >
                  {tCommon("actions.reset")}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  className="ml-auto"
                  onClick={() => {
                    onChange({ ...value, everyone: false, filters: draftFilters });
                    setFilterOpen(false);
                  }}
                >
                  {tCommon("actions.apply")}
                </Button>
              </>
            }
          />
        </div>
      )}

      {value.filters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {value.filters.map((filter, i) => (
            <FilterWordChip
              key={`${filter.field}-${i}`}
              filter={filter}
              field={catalog.find((f) => f.key === filter.field) ?? null}
              dto={fields.data?.find((f) => f.id === filter.field) ?? null}
              onRemove={() => onChange({ ...value, filters: value.filters.filter((_, j) => j !== i) })}
              onWord={(word) => reportWord(wordKey(filter, i), word)}
            />
          ))}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="ml-auto text-secondary"
            onClick={() => onChange({ everyone: false, userIds: [], filters: [] })}
          >
            {t("send.clearAll")}
          </Button>
        </div>
      )}

      {error ? (
        <FieldError id={errorId} className="mt-0">
          {error}
        </FieldError>
      ) : (value.everyone || value.userIds.length > 0 || value.filters.length > 0) && (
        <div role="status" className="flex min-h-5 items-center gap-1 text-label text-tertiary">
          {previewError && count === undefined ? (
            <span className="text-danger-text">{previewError}</span>
          ) : previewLoading && count === undefined ? (
            <NodRing size="sm" />
          ) : count === 0 ? (
            <span>{t("send.noOne")}</span>
          ) : count !== undefined && preview ? (
            <>
              <span>{countText ?? t.rich("send.count", { count, b: (chunks) => <b className="font-semibold text-primary">{chunks}</b> })}</span>
              <span aria-hidden>·</span>
              <Button type="button" variant="link" size="sm" className="text-label font-medium" onClick={onSeeWho}>
                {t("send.seeWho")}
              </Button>
            </>
          ) : null}
        </div>
      )}
    </div>
  );
};

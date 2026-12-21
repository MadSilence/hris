"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

import { Button } from "@/components/desact/button";
import { Skeleton } from "@/components/desact/skeleton";
import SettingsPageHeader from "@/components/layout/SettingsPageHeader/SettingsPageHeader";
import { PublicHolidayCalendarFields } from "../PublicHolidayCalendarFields";
import { PublicHolidayYearSelect } from "../PublicHolidayYearSelect";

import {
  PublicHolidayDaysEditor,
  type DraftHoliday,
  type DraftHolidayErrors,
} from "../PublicHolidayDaysEditor";
import { toReplaceYearItems, validateDraftCalendar } from "../PublicHolidayDaysEditor/draftCalendar";
import { templateDisplayName } from "../PublicHolidayTemplatePicker";
import { useDateFormatter } from "@/lib/date";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { InlineAlert } from "@/components/desact/alert";
import { fallbackErrorMessage, messageForError } from "@/lib/errors/errorMessages";
import { totalDraftDays } from "../PublicHolidayDaysEditor/holidaySpan";
import { useCreatePublicHolidayCalendar } from "../../hooks/useCreatePublicHolidayCalendar";
import { usePublicHolidayTemplate } from "../../hooks/usePublicHolidayTemplate";
import { usePublicHolidayTemplatePreview } from "../../hooks/usePublicHolidayTemplatePreview";
import { useReplacePublicHolidayYear } from "../../hooks/useReplacePublicHolidayYear";
import {
  PublicHolidayCalendarSourceType,
  PublicHolidayCalendarStatus,
} from "@/api/modules/publicHolidays/calendars/dto";
import { PublicHolidayTemplateProvider } from "@/api/modules/publicHolidays/templates/dto";

/** Which provider owns the days, so a later re-fill knows who to ask. */
const sourceTypeOf = (provider?: PublicHolidayTemplateProvider) => {
  if (provider === PublicHolidayTemplateProvider.NagerDate) {
    return PublicHolidayCalendarSourceType.Nager;
  }
  if (provider === PublicHolidayTemplateProvider.GoogleCalendar) {
    return PublicHolidayCalendarSourceType.Google;
  }
  return PublicHolidayCalendarSourceType.Manual;
};

export function PublicHolidayCalendarNewPage() {
  const t = useTranslations("timeOff");
  const tCommon = useTranslations("common");
  const formatDisplayDate = useDateFormatter();
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateId = searchParams.get("templateId") ?? "";
  /** Chosen in the import wizard: the template read through one subdivision. */
  const templateRegion = searchParams.get("region") ?? "";

  const [draftName, setDraftName] = useState(
    templateId ? "" : t("publicHolidays.newCalendar.defaultName"),
  );
  const [draftYear, setDraftYear] = useState(() => new Date().getFullYear());
  const [draftCountry, setDraftCountry] = useState("");
  const [draftRegion, setDraftRegion] = useState("");
  const [draftHolidays, setDraftHolidays] = useState<DraftHoliday[]>([]);
  /** The year whose template days are currently in the editor; null until the first seed. */
  const [seededYear, setSeededYear] = useState<number | null>(templateId ? null : draftYear);
  const [nameTouched, setNameTouched] = useState(false);

  const { data: template } = usePublicHolidayTemplate({ templateId });

  /** Seeds country and region from the template once, filling blanks only: a touched value is never overwritten. */
  const [locationSeeded, setLocationSeeded] = useState(!templateId);

  useEffect(() => {
    if (!template || locationSeeded) return;

    setDraftCountry(template.countryCode === "GLOBAL" ? "" : template.countryCode);
    setDraftRegion(templateRegion || (template.regionCode ?? ""));
    setLocationSeeded(true);
  }, [template, locationSeeded, templateRegion]);

  const {
    data: templatePreview,
    isFetching: isPreviewFetching,
    // An unreachable provider (`PHT00004`) must not look like a country with no holidays.
    error: previewError,
    refetch: refetchPreview,
  } = usePublicHolidayTemplatePreview({
    templateId,
    year: draftYear,
    regionCode: templateRegion || null,
  });

  // Only while a template is selected. Typing a calendar by hand is a legitimate empty editor.
  const previewFailed = Boolean(templateId) && !isPreviewFetching && !!previewError;

  const createCalendarMutation = useCreatePublicHolidayCalendar();
  const replaceYearMutation = useReplacePublicHolidayYear();

  const [nameError, setNameError] = useState("");
  const [holidayErrors, setHolidayErrors] = useState<DraftHolidayErrors>({});
  const [generalError, setGeneralError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  /** Re-seeds the editor whenever the template answers for a different year; a typed name survives. */
  useEffect(() => {
    if (!templatePreview || templatePreview.year === seededYear) return;

    if (!nameTouched) {
      const base = templateDisplayName({ name: templatePreview.templateName });
      setDraftName(templateRegion ? `${base} — ${templateRegion}` : base);
    }

    setDraftHolidays(
      templatePreview.holidays.map((holiday) => ({
        localId: crypto.randomUUID(),
        name: holiday.name,
        holidayDate: holiday.holidayDate,
        // The provider merges its day-by-day listing into spans, so a multi-day holiday arrives as
        // one row. Blank means "same day" to the editor.
        endDate: holiday.endDate && holiday.endDate !== holiday.holidayDate ? holiday.endDate : "",
        sourceEventId: holiday.sourceEventId,
      })),
    );
    setSeededYear(templatePreview.year);
  }, [templatePreview, seededYear, nameTouched, templateRegion]);

  const validate = (): boolean => {
    const checked = validateDraftCalendar(draftName, draftHolidays, t, formatDisplayDate);
    setNameError(checked.nameError);
    setGeneralError(checked.generalError);
    setHolidayErrors(checked.holidayErrors);
    return checked.valid;
  };

  /**
   * The calendar once the server has it. A year refused after that must not create a second calendar on the next
   * Save, so from then on Save only writes the year.
   */
  const [created, setCreated] = useState<string | null>(null);
  const [yearError, setYearError] = useState("");

  const openCreated = (calendarId: string) => router.push(`/settings/time/public-holidays/${calendarId}`);

  const saveYear = async (calendarId: string) => {
    try {
      // One request for the whole year, not one per day.
      await replaceYearMutation.mutateAsync({
        calendarId,
        year: draftYear,
        holidays: toReplaceYearItems(draftHolidays),
      });
      openCreated(calendarId);
    } catch (error) {
      setYearError(messageForError(error));
    }
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setIsSubmitting(true);
    setYearError("");

    try {
      if (created) {
        await saveYear(created);
        return;
      }

      let calendarId: string;
      try {
        const calendar = await createCalendarMutation.mutateAsync({
          name: draftName.trim(),
          status: PublicHolidayCalendarStatus.Active,
          // A template-built calendar keeps the link to its source, so it can be re-filled later.
          sourceType: sourceTypeOf(template?.provider),
          sourceExternalId: template?.id ?? null,
          sourceCountryCode: draftCountry.trim() || null,
          sourceRegionCode: draftRegion.trim() || null,
        });
        if (!calendar?.id) throw new Error(fallbackErrorMessage());
        calendarId = calendar.id;
      } catch (error) {
        setGeneralError(messageForError(error));
        return;
      }

      setCreated(calendarId);
      await saveYear(calendarId);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Both writes run only inside a submit, so the submit's own flag covers them.
  const isLoading = isSubmitting;
  /* `seededYear` is only set by a preview that came back; a failed preview is an answer too, so stop waiting. */
  const isFirstTemplateLoad = Boolean(templateId) && seededYear === null && !previewFailed;

  if (isFirstTemplateLoad) {
    return (
      <div className="flex h-(--page-fill-height) flex-col overflow-hidden">
        <div className="shrink-0">
          <SettingsPageHeader
            title={t("publicHolidays.newCalendar.title")}
            backHref="/settings/time/public-holidays"
          />
          <div className="space-y-4 pt-5">
            <Skeleton className="h-9 w-full max-w-sm" />
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-(--page-fill-height) flex-col overflow-hidden">
      {/* Everything above the day list stays put; only the list below scrolls. */}
      <div className="shrink-0">
        <div className="flex items-center justify-between gap-4">
          <SettingsPageHeader
            title={t("publicHolidays.newCalendar.title")}
            backHref="/settings/time/public-holidays"
          />
          <Button type="button" onClick={handleSubmit} disabled={isLoading} loading={isLoading} loadingLabel={tCommon("actions.saving")}>
            {tCommon("actions.save")}
          </Button>
        </div>

        <div className="pt-5">
          <PublicHolidayCalendarFields
            idPrefix="new-calendar"
            name={draftName}
            onNameChange={(value) => {
              setNameTouched(true);
              setDraftName(value);
              if (nameError) setNameError("");
            }}
            nameError={nameError}
            countryCode={draftCountry}
            onCountryChange={setDraftCountry}
            regionCode={draftRegion}
            onRegionChange={setDraftRegion}
            countryName={template?.countryName}
            disabled={isLoading}
          />
        </div>

        <div className="flex items-end justify-between gap-4 pb-4 pt-6">
          <div>
            <h2 className="mb-1 text-body font-semibold text-primary">
              {t("publicHolidays.newCalendar.holidayDays")}
            </h2>
            <p className="text-body text-tertiary">
              {t("publicHolidays.newCalendar.holidayDaysHint")}
              {templateId && isPreviewFetching ? (
                <span className="ml-2">{t("publicHolidays.newCalendar.loadingYear", { year: String(draftYear) })}</span>
              ) : previewFailed ? null : (
                draftHolidays.length > 0 && (
                  <span className="ml-2 font-medium text-primary">
                    {t("publicHolidays.newCalendar.daysAdded", { count: totalDraftDays(draftHolidays) })}
                  </span>
                )
              )}
            </p>
          </div>

          <PublicHolidayYearSelect
            id="new-calendar-year"
            value={draftYear}
            onChange={setDraftYear}
            disabled={isLoading}
          />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto pb-6">
        {previewFailed && draftHolidays.length === 0 ? (
          /*
            An empty-state invitation would tell somebody who picked Germany that Germany has no holidays.
            The reason and a retry come first; the editor stays open underneath for entering days by hand.
          */
          <ErrorState
            error={previewError}
            title={t("publicHolidays.newCalendar.yearFailed", { year: String(draftYear) })}
            onRetry={() => void refetchPreview()}
            compact
          />
        ) : draftHolidays.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-card border border-dashed px-6 py-10 text-center">
            <div className="mb-3 rounded-card bg-subtle p-3">
              <Icon icon={Calendar03Icon} size="lg" className="text-tertiary" />
            </div>
            <p className="text-body font-medium text-primary">
              {t("publicHolidays.newCalendar.noHolidays")}
            </p>
            <p className="mt-1 text-body text-tertiary">
              {t("publicHolidays.newCalendar.addFirst")}
            </p>
            <div className="mt-4">
              <PublicHolidayDaysEditor
                holidays={draftHolidays}
                onChange={setDraftHolidays}
                errors={holidayErrors}
                disabled={isLoading}
              />
            </div>
          </div>
        ) : (
          <PublicHolidayDaysEditor
            holidays={draftHolidays}
            onChange={setDraftHolidays}
            errors={holidayErrors}
            disabled={isLoading}
          />
        )}

        <FormError message={generalError || null} className="mt-3" />
        {created && yearError && (
          <InlineAlert
            tone="declined"
            className="mt-3"
            title={t("publicHolidays.newCalendar.yearNotSaved", { year: String(draftYear) })}
            action={
              <div className="flex gap-2">
                <Button type="button" variant="secondary" size="sm" onClick={() => openCreated(created)}>
                  {t("publicHolidays.newCalendar.openCalendar")}
                </Button>
                <Button type="button" size="sm" onClick={handleSubmit} disabled={isLoading}>
                  {tCommon("actions.retry")}
                </Button>
              </div>
            }
          >
            {yearError}
          </InlineAlert>
        )}
      </div>
    </div>
  );
}

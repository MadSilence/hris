"use client";

import { FC, useState } from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { FormError } from "@/components/feedback/FormError";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { PublicHolidayCalendarWeekendSubstitution } from "@/api/modules/publicHolidays/calendars/dto";
import type { PublicHolidayCalendar } from "@/models/publicHolidays/calendar";
import type { PublicHoliday } from "@/models/publicHolidays/holiday";
import { useDateFormatter } from "@/lib/date";
import { PublicHolidayDaysEditor, type DraftHoliday } from "../PublicHolidayDaysEditor";
import { type DraftCalendarErrors, toReplaceYearItems, validateDraftCalendar } from "../PublicHolidayDaysEditor/draftCalendar";
import { totalDraftDays } from "../PublicHolidayDaysEditor/holidaySpan";
import { mapServerFieldErrors } from "../PublicHolidayDaysEditor/serverFieldErrors";
import { PublicHolidayCalendarFields } from "../PublicHolidayCalendarFields";
import { PublicHolidayYearSelect } from "../PublicHolidayYearSelect";
import { useInvalidatePublicHolidaysQuery } from "../../hooks/usePublicHolidayCalendars";
import { useReplacePublicHolidayYear } from "../../hooks/useReplacePublicHolidayYear";
import { useUpdatePublicHolidayCalendar } from "../../hooks/useUpdatePublicHolidayCalendar";
import { PublicHolidayActionError } from "../../utils";

type Props = {
  calendar: PublicHolidayCalendar;
  /** Days of the selected year only. */
  holidays: PublicHoliday[];
  year: number;
  onYearChange: (year: number) => void;
  /** After a save, or on Cancel. */
  onClose: () => void;
};

function holidaysToDraft(holidays: PublicHoliday[]): DraftHoliday[] {
  return holidays.map((h) => ({
    localId: h.id,
    id: h.id,
    name: h.name,
    holidayDate: h.holidayDate,
    endDate: h.endDate && h.endDate !== h.holidayDate ? h.endDate : "",
    dayPart: h.dayPart,
    sourceEventId: h.sourceEventId,
  }));
}

const NO_ERRORS: DraftCalendarErrors = { nameError: "", generalError: "", holidayErrors: {} };

/** The calendar's fields and one year of its days, edited together and saved as one. Mounted on Edit. */
export const PublicHolidayYearEditor: FC<Props> = ({ calendar, holidays, year, onYearChange, onClose }) => {
  const t = useTranslations("timeOff");
  const tCommon = useTranslations("common");
  const formatDisplayDate = useDateFormatter();
  const invalidate = useInvalidatePublicHolidaysQuery();
  const updateCalendar = useUpdatePublicHolidayCalendar();
  const replaceYear = useReplacePublicHolidayYear();

  const [name, setName] = useState(calendar.name);
  const [country, setCountry] = useState(calendar.sourceCountryCode ?? "");
  const [region, setRegion] = useState(calendar.sourceRegionCode ?? "");
  const [substitution, setSubstitution] =
    useState<PublicHolidayCalendarWeekendSubstitution>(calendar.weekendSubstitution);
  const [draftHolidays, setDraftHolidays] = useState<DraftHoliday[]>(() => holidaysToDraft(holidays));
  /**
   * The calendar's version when Edit was pressed, not read off `calendar` at save time: a refetch while
   * editing would otherwise overwrite a colleague's save instead of being refused.
   */
  const [version, setVersion] = useState<number | undefined>(calendar.version);
  const [errors, setErrors] = useState<DraftCalendarErrors>(NO_ERRORS);
  const [saveError, setSaveError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const dirty =
    JSON.stringify([name, country, region, substitution, draftHolidays]) !==
    JSON.stringify([
      calendar.name,
      calendar.sourceCountryCode ?? "",
      calendar.sourceRegionCode ?? "",
      calendar.weekendSubstitution,
      holidaysToDraft(holidays),
    ]);
  const leaveGuard = useUnsavedChangesGuard(dirty);

  const handleSave = async (): Promise<boolean> => {
    const checked = validateDraftCalendar(name, draftHolidays, t, formatDisplayDate);
    setErrors(checked);
    if (!checked.valid) return false;

    setIsSaving(true);
    setSaveError("");

    const nextCountry = country.trim() || null;
    const nextRegion = region.trim() || null;
    const metaChanged =
      name.trim() !== calendar.name ||
      nextCountry !== (calendar.sourceCountryCode ?? null) ||
      nextRegion !== (calendar.sourceRegionCode ?? null) ||
      substitution !== calendar.weekendSubstitution;

    // Both writes are guarded on the calendar's version. The fields go first and move it, so the
    // year is sent the version that write produced rather than the one the editor was opened with.
    let yearVersion = version;

    try {
      // A refusal here (E00409 included) keeps the editor open and stops before the year is saved.
      if (metaChanged) {
        const answer = await updateCalendar.mutateAsync({
          id: calendar.id,
          body: {
            name: name.trim(),
            sourceType: calendar.sourceType,
            sourceExternalId: calendar.sourceExternalId,
            sourceCountryCode: nextCountry,
            sourceRegionCode: nextRegion,
            weekendSubstitution: substitution,
            version: yearVersion,
          },
        });
        yearVersion = answer?.version ?? yearVersion;
        // Kept for a retry: if the year is refused below, the editor stays open, and the next Save
        // must not be refused for the version this person's own first write moved.
        setVersion(yearVersion);
      }

      // The whole year in one request: the server diffs it.
      await replaceYear.mutateAsync({
        calendarId: calendar.id,
        year,
        version: yearVersion,
        holidays: toReplaceYearItems(draftHolidays),
      });
      onClose();
      return true;
    } catch (error) {
      if (error instanceof PublicHolidayActionError) {
        // The backend points at the row it refused — a collision with the neighbouring year is
        // something the editor cannot see on its own, since it only holds one year.
        setErrors({ ...NO_ERRORS, holidayErrors: mapServerFieldErrors(error.fieldErrors, draftHolidays) });
        setSaveError(error.message);
        // The year closed under the open editor (a reopening ends with the day): re-read, so the page offers Reopen.
        if (error.code === "PHC00019") invalidate();
      } else {
        setSaveError(t("publicHolidays.details.saveFailed"));
      }
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-5">
      <div className="flex flex-none items-center justify-between gap-4">
        <h3 className="text-body font-semibold text-primary">{t("publicHolidays.details.editTitle")}</h3>
        <div className="flex gap-2">
          <Button type="button"
            variant="secondary"
            className="gap-1.5"
            disabled={isSaving}
            onClick={onClose}
          >
            <Icon icon={Cancel01Icon} size="sm" />
            {tCommon("actions.cancel")}
          </Button>
          <Button type="button" disabled={isSaving} loading={isSaving} loadingLabel={tCommon("actions.saving")} onClick={handleSave}>
            {tCommon("actions.save")}
          </Button>
        </div>
      </div>

      <div className="flex-none">
        <PublicHolidayCalendarFields
          idPrefix="edit-calendar"
          name={name}
          onNameChange={(value) => {
            setName(value);
            if (errors.nameError) setErrors((current) => ({ ...current, nameError: "" }));
          }}
          nameError={errors.nameError}
          countryCode={country}
          onCountryChange={setCountry}
          regionCode={region}
          onRegionChange={setRegion}
          weekendSubstitution={substitution}
          onWeekendSubstitutionChange={setSubstitution}
          disabled={isSaving}
        />
      </div>

      <div className="flex flex-none items-end justify-between gap-4">
        <div>
          <h2 className="mb-1 text-body font-semibold text-primary">
            {t("publicHolidays.newCalendar.holidayDays")}
          </h2>
          <p className="text-body text-tertiary">
            {t("publicHolidays.newCalendar.holidayDaysHint")}
            {draftHolidays.length > 0 && (
              <span className="ml-2 font-medium text-primary">
                {t("publicHolidays.newCalendar.daysAdded", { count: totalDraftDays(draftHolidays) })}
              </span>
            )}
          </p>
        </div>

        {/* Editing is scoped to one year, so the year is fixed while the form is open. */}
        <PublicHolidayYearSelect value={year} onChange={onYearChange} disabled />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto pr-1">
        <PublicHolidayDaysEditor
          holidays={draftHolidays}
          onChange={setDraftHolidays}
          errors={errors.holidayErrors}
          disabled={isSaving}
        />
        {errors.generalError && <FormError message={errors.generalError} />}
      </div>

      {saveError && <FormError message={saveError} />}

      <ConfirmCancelModal
        isOpen={leaveGuard.pendingHref !== null}
        onCancelAction={leaveGuard.stay}
        onConfirmAction={leaveGuard.leave}
        onSaveAction={handleSave}
        changedName={calendar.name}
      />
    </div>
  );
};

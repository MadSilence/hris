"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { FieldError } from "@/components/desact/field-error";
import { useLeaveGuard } from "@/components/hooks/useLeaveGuard";
import { useSavedElsewhere } from "@/components/hooks/useSavedElsewhere";
import { AskForAddressDialog } from "@/components/modules/publicHolidays/AskForAddressDialog";
import { CalendarField, useCalendarReader } from "@/components/modules/publicHolidays/CalendarField";
import { useHolidayMutation, useHolidayWay, useHolidayWayPreview } from "@/components/modules/publicHolidays/data";
import { HeadquartersMark } from "@/components/modules/settings/modules/office/components/HeadquartersMark";
import {
  SavedElsewhere,
  SettingsLoadError,
  SettingsSaveRow,
  SettingsSection,
  SettingsSheet,
} from "@/components/modules/settings/shared/SettingsSheet";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { messageForError } from "@/lib/errors/errorMessages";
import { saveRefusal } from "@/lib/errors/savedElsewhere";
import type { CalendarChoice, HolidayWay, HolidayWaySettings } from "@/models/publicHolidays/holidayCalendars";
import { GiveRow, GiveRows, SectionHint } from "./GiveRow";
import { MixLines } from "./MixLines";
import { PickedByHand } from "./PickedByHand";
import { SwitchWayDialog } from "./SwitchWayDialog";
import { WAY_ICONS, WayCards } from "./WayCards";
import {
  asksForRegion, changeCount, draftOf, isComplete, moveOnto, requestOf, rowId, signature, type DraftRow, type WayDraft,
} from "./wayDraft";

/** The one way the company gives out holiday calendars, and the people whose calendar was picked by hand. */
export const WhoGetsWhat: FC = () => {
  const way = useHolidayWay();
  if (way.isError && !way.data) return <SettingsLoadError error={way.error} onRetry={() => void way.refetch()} />;
  if (!way.data) return <WaySkeleton />;
  return <WayForm settings={way.data} way={way.data.way ?? "EVERYONE"} />;
};

const WayForm: FC<{ settings: HolidayWaySettings; way: HolidayWay }> = ({ settings, way }) => {
  const t = useTranslations("holidays.way");
  const tField = useTranslations("holidays.field");
  const read = useCalendarReader();
  const keyOf = (choice: CalendarChoice) => read(choice).key;
  const save = useHolidayMutation("saveHolidayWayAction");
  const [edited, setEdited] = useState<{ draft: WayDraft; from: WayDraft } | null>(null);
  const [tried, setTried] = useState(false);
  const [switching, setSwitching] = useState<HolidayWay | null>(null);
  const [asking, setAsking] = useState(false);

  const stored = draftOf(settings, way);
  // Right after a switch the edits still belong to the way before it.
  const draft = edited?.draft.way === way ? edited.draft : stored;
  const dirty = draft !== stored && signature(draft, keyOf) !== signature(stored, keyOf);
  const guard = useLeaveGuard(dirty);
  const busy = save.isPending;

  // The version stays the one the first change was made over, so a colleague's save in between is refused.
  const change = (part: Partial<Pick<WayDraft, "companyCalendar" | "everyoneElse" | "rows" | "picked">>) =>
    setEdited((before) => ({ from: before?.from ?? stored, draft: { ...(before?.draft ?? stored), ...part } }));
  const elsewhere = useSavedElsewhere(draft.version, settings.version, () =>
    setEdited((before) => (before?.draft.way === way ? { from: stored, draft: moveOnto(stored, before.from, before.draft) } : null)));
  const changeRow = (row: DraftRow, choice: CalendarChoice) =>
    change({ rows: draft.rows.map((one) => (one === row ? { ...row, choice, touched: true } : one)) });

  // Lines added or moved take people from each other; only the server can say how many each has now.
  const order = (rows: DraftRow[]) => rows.map(rowId).join();
  const recount = way === "MIX" && order(draft.rows) !== order(stored.rows);
  const counted = useHolidayWayPreview(
    recount
      ? {
          way,
          lines: draft.rows.map(({ kind, ref, choice }) => ({ kind, ref, choice: choice ?? { kind: "NO_HOLIDAYS" } })),
          picked: [],
          version: draft.version,
        }
      : null,
  ).data;
  const peopleOf = (row: DraftRow) => counted?.linePeople[draft.rows.indexOf(row)] ?? row.people;

  const submit = async (): Promise<boolean> => {
    setTried(true);
    if (!isComplete(draft)) return false;
    if (!dirty) return true;
    try {
      await save.mutateAsync([requestOf(draft, stored, keyOf)]);
      setEdited(null);
      setTried(false);
      elsewhere.clear();
      return true;
    } catch (refusal) {
      elsewhere.refused(refusal);
      return false;
    }
  };

  const switched = switching
    ? requestOf(
        { ...draftOf(settings, switching), version: draft.version, companyCalendar: draft.companyCalendar, picked: draft.picked },
        stored,
        keyOf,
      )
    : null;
  const doSwitch = async () => {
    if (!switched) return;
    try {
      await save.mutateAsync([switched]);
      setEdited(null);
      setTried(false);
      setSwitching(null);
      elsewhere.clear();
    } catch {
      // The refusal shows in the window.
    }
  };

  const error = save.error ? messageForError(save.error) : null;
  const company = draft.companyCalendar ? read(draft.companyCalendar) : null;
  const companyOption = { kind: "COMPANY_CALENDAR" as const, label: tField("companyCalendar") };
  const companyField = (name: string) => (
    <CalendarField
      aria-label={t("calendarOf", { name })}
      value={draft.companyCalendar}
      onChange={(companyCalendar) => change({ companyCalendar })}
      placeholder={t("pickCalendar")}
      disabled={busy}
    />
  );

  const perPerson = [
    { kind: "COUNTRY_THEY_LIVE_IN" as const, label: tField("countryTheyLiveIn") },
    { kind: "NO_HOLIDAYS" as const, label: tField("noHolidays") },
  ];

  const row = (one: DraftRow) => {
    const region = asksForRegion(one);
    const missing = tried && one.choice === null;
    const extra = [
      ...(way === "BY_OFFICE" || one.company ? [companyOption] : []),
      ...(way === "MIX" ? perPerson : []),
    ];
    return (
      <GiveRow
        key={rowId(one)}
        name={one.name}
        after={one.headquarters && way === "BY_OFFICE" && <HeadquartersMark size="sm" />}
        people={peopleOf(one)}
      >
        <CalendarField
          aria-label={t("calendarOf", { name: one.name })}
          value={region ? null : one.choice}
          regionOf={region ? one.ref : undefined}
          onChange={(choice) => changeRow(one, choice)}
          extra={extra}
          placeholder={t("pickCalendar")}
          invalid={missing}
          disabled={busy}
        />
        {region && <p className="mt-1.5 text-hint text-status-pending-text">{t("countries.regionHint")}</p>}
        {missing && <FieldError>{t("pickCalendar")}</FieldError>}
      </GiveRow>
    );
  };

  return (
    <>
      {dirty && elsewhere.shown && <SavedElsewhere />}
      <SettingsSheet>
        <div className="flex flex-col gap-3 px-[34px] pt-[26px] pb-[22px]">
          <WayCards
            value={way}
            hasOffices={settings.offices.length > 0}
            disabled={busy}
            onPick={(next) => {
              if (next === way) return;
              save.reset();
              setSwitching(next);
            }}
          />
          <p className="text-label font-normal text-tertiary">{t("newPeople")}</p>
        </div>

        {way === "EVERYONE" && (
          <SettingsSection wide icon={WAY_ICONS.EVERYONE} title={t("everyone.title")}>
            <GiveRows>
              <GiveRow name={t("everyone.all")} people={settings.people}>{companyField(t("everyone.all"))}</GiveRow>
            </GiveRows>
            <SectionHint>{t("everyone.hint")}</SectionHint>
          </SettingsSection>
        )}

        {way === "BY_OFFICE" && (
          <SettingsSection wide icon={WAY_ICONS.BY_OFFICE} title={t("offices.title")}>
            <GiveRows>
              {draft.rows.map(row)}
              {settings.withoutOffice > 0 && (
                <GiveRow oneLine name={t("offices.without")} people={settings.withoutOffice}>
                  <span className="flex min-h-9 items-center gap-2.5 pl-[13px] text-body text-primary">
                    {company?.mark}
                    {tField("companyCalendar")}
                  </span>
                </GiveRow>
              )}
            </GiveRows>
          </SettingsSection>
        )}

        {way === "BY_COUNTRY" && (
          <SettingsSection wide icon={WAY_ICONS.BY_COUNTRY} title={t("countries.title")}>
            <GiveRows>
              {draft.rows.map(row)}
              {settings.withoutAddress.length > 0 && (
                <GiveRow oneLine name={t("countries.noAddress")} people={settings.withoutAddress.length}>
                  <span className="flex min-h-9 items-center gap-2.5 pl-[13px] text-body text-primary">
                    {company?.mark}
                    <span className="min-w-0 flex-1 break-words">{company ? company.label : tField("noHolidays")}</span>
                    <Button type="button" variant="secondary" size="sm" onClick={() => setAsking(true)}>
                      {t("countries.ask")}
                    </Button>
                  </span>
                </GiveRow>
              )}
            </GiveRows>
            <SectionHint>{t("countries.hint")}</SectionHint>
          </SettingsSection>
        )}

        {way === "MIX" && (
          <SettingsSection wide icon={WAY_ICONS.MIX} title={t("mix.title")}>
            <MixLines
              rows={draft.rows}
              offices={settings.offices}
              disabled={busy}
              onChange={(rows) => change({ rows })}
              renderRow={row}
            />
            <div className="border-t border-divider">
              <GiveRow name={t("mix.rest")} people={counted?.everyoneElse ?? settings.everyoneElse}>
                <CalendarField
                  aria-label={t("calendarOf", { name: t("mix.rest") })}
                  value={draft.everyoneElse ?? draft.companyCalendar}
                  onChange={(choice) =>
                    change(
                      perPerson.some((one) => one.kind === choice.kind)
                        ? { everyoneElse: choice }
                        : { everyoneElse: null, companyCalendar: choice },
                    )
                  }
                  extra={perPerson}
                  placeholder={t("pickCalendar")}
                  disabled={busy}
                />
              </GiveRow>
              <div className="mt-1"><SectionHint>{t("mix.hint")}</SectionHint></div>
            </div>
          </SettingsSection>
        )}

        <PickedByHand picked={draft.picked} onChange={(picked) => change({ picked })} tried={tried} disabled={busy} />

        <SettingsSaveRow
          dirty={dirty}
          saving={busy && !switching}
          error={dirty && !switching ? saveRefusal(save.error) : null}
          onSave={() => void submit()}
        />
      </SettingsSheet>

      {switched && (
        <SwitchWayDialog
          request={switched}
          saving={busy}
          error={error}
          onSwitch={() => void doSwitch()}
          onClose={() => {
            save.reset();
            setSwitching(null);
          }}
        />
      )}
      {asking && <AskForAddressDialog open onOpenChange={setAsking} people={settings.withoutAddress} cannotAdd={settings.cannotAddAddress} />}
      <ConfirmCancelModal
        isOpen={guard.asking}
        onCancelAction={guard.stay}
        onConfirmAction={guard.leave}
        onSaveAction={submit}
        changes={dirty ? changeCount(draft, stored, keyOf) : undefined}
      />
    </>
  );
};

const WaySkeleton: FC = () => {
  const t = useTranslations("common");
  return (
    <SettingsSheet role="status" aria-label={t("states.loadingShort")}>
      <div className="grid grid-cols-1 gap-3 px-[34px] pt-[26px] pb-[52px] @min-[480px]/page:grid-cols-2 @min-[860px]/page:grid-cols-4">
        {[0, 1, 2, 3].map((card) => (
          <span key={card} className="shimmer h-40 rounded-card bg-mist" />
        ))}
      </div>
      {[3, 2].map((rows, section) => (
        <div
          key={section}
          className="grid gap-x-12 gap-y-6 border-t border-divider px-[34px] py-8 @min-[860px]/page:grid-cols-[260px_minmax(0,1fr)]"
        >
          <div className="flex h-10 items-center gap-3">
            <span className="shimmer size-10 rounded-pill bg-mist" />
            <span className="shimmer h-[18px] w-36 rounded-control bg-mist" />
          </div>
          <div className="flex flex-col gap-6">
            {Array.from({ length: rows }, (_, row) => (
              <div key={row} className="flex h-9 items-center justify-between gap-5">
                <span className="shimmer h-[18px] w-36 rounded-control bg-mist" />
                <span className="shimmer h-9 w-[260px] rounded-control bg-mist" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </SettingsSheet>
  );
};

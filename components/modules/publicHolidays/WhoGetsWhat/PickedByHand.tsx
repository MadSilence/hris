"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon, UserIcon } from "@hugeicons/core-free-icons";
import { useSegmentResolve } from "@/components/audience/hooks/useSegmentResolve";
import { Button } from "@/components/desact/button";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { PersonAvatar } from "@/components/modules/automations/shared";
import { useDebouncedValue } from "@/components/modules/organization/modules/profile/hooks/useDebouncedValue";
import { CalendarField } from "@/components/modules/publicHolidays/CalendarField";
import { SettingsSection } from "@/components/modules/settings/shared/SettingsSheet";
import { Combobox } from "@/components/ui/Combobox";
import type { HolidayPerson } from "@/models/publicHolidays/holidayCalendars";
import { emptySegment } from "@/models/segment/Segment";
import { displayName } from "@/models/user/personName";
import { GiveRow, GiveRows, SectionHint } from "./GiveRow";
import { useListState } from "./PlacePicker";
import type { DraftPick } from "./wayDraft";

const PersonPicker: FC<{ taken: Set<string>; onPick: (person: HolidayPerson) => void }> = ({ taken, onPick }) => {
  const t = useTranslations("holidays.way.picked");
  const listState = useListState();
  const [open, setOpen] = useState(true);
  const [query, setQuery] = useState("");
  const typed = useDebouncedValue(query, 300);
  const people = useSegmentResolve(emptySegment(), open, typed);
  const found = people.items
    .filter((one) => !taken.has(one.id))
    .map((one) => ({ id: one.id, name: displayName(one) || one.email || "", avatarUrl: one.avatarUrl ?? null, jobName: null }));
  return (
    <Combobox
      aria-label={t("add")}
      options={found.map((one) => ({
        value: one.id,
        label: one.name,
        icon: <PersonAvatar name={one.name} avatarUrl={one.avatarUrl} size={22} />,
      }))}
      value={null}
      onChange={(id) => {
        const person = found.find((one) => one.id === id);
        if (person) onPick(person);
      }}
      open={open}
      onOpenChange={setOpen}
      onQueryChange={setQuery}
      listState={listState({ ...people, isLoading: people.isLoading || query !== typed })}
      onListScroll={({ currentTarget: list }) => {
        const left = list.scrollHeight - list.scrollTop - list.clientHeight;
        if (left < 96 && people.hasNextPage && !people.isFetchingNextPage) void people.fetchNextPage();
      }}
    />
  );
};

/** The people whose calendar somebody picked for them; it wins over the company's way. */
export const PickedByHand: FC<{
  picked: DraftPick[];
  onChange: (picked: DraftPick[]) => void;
  /** A save was tried: a person without a calendar is pointed at. */
  tried: boolean;
  disabled: boolean;
}> = ({ picked, onChange, tried, disabled }) => {
  const t = useTranslations("holidays.way");
  const tField = useTranslations("holidays.field");
  const tCommon = useTranslations("common");
  const [adding, setAdding] = useState(false);
  const extra = [
    { kind: "NO_HOLIDAYS" as const, label: tField("noHolidays") },
    { kind: "USUAL" as const, label: tField("usual") },
  ];

  return (
    <SettingsSection wide icon={UserIcon} title={t("picked.title")}>
      {picked.length > 0 && (
        <GiveRows>
          {picked.map((one) => {
            const missing = tried && one.choice === null;
            return (
              <GiveRow
                key={one.person.id}
                name={one.person.name}
                mark={<PersonAvatar name={one.person.name} avatarUrl={one.person.avatarUrl} size={28} />}
              >
                <CalendarField
                  aria-label={t("calendarOf", { name: one.person.name })}
                  value={one.choice}
                  onChange={(choice) =>
                    onChange(
                      // A person just added has nothing to go back from: their usual calendar is no pick at all.
                      one.added && choice.kind === "USUAL"
                        ? picked.filter((other) => other !== one)
                        : picked.map((other) => (other === one ? { ...one, choice } : other)),
                    )
                  }
                  extra={extra}
                  placeholder={t("pickCalendar")}
                  invalid={missing}
                  disabled={disabled}
                />
                {missing && <FieldError>{t("pickCalendar")}</FieldError>}
              </GiveRow>
            );
          })}
        </GiveRows>
      )}
      {adding ? (
        <div className="relative">
          <PersonPicker
            taken={new Set(picked.map((one) => one.person.id))}
            onPick={(person) => {
              setAdding(false);
              onChange([...picked, { person, choice: null, added: true }]);
            }}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={tCommon("actions.cancel")}
            onClick={() => setAdding(false)}
            className="absolute top-0.5 -right-8 text-tertiary"
          >
            <Icon icon={Cancel01Icon} size="sm" />
          </Button>
        </div>
      ) : (
        <div>
          <Button type="button" variant="secondary" size="sm" glyph="add" disabled={disabled} onClick={() => setAdding(true)}>
            {t("picked.add")}
          </Button>
        </div>
      )}
      <SectionHint>{t("picked.hint")}</SectionHint>
    </SettingsSection>
  );
};

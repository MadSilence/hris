"use client";

import { useState, type FC, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { NodRing } from "@/components/desact/nod";
import { CalendarMark } from "@/components/modules/publicHolidays/CalendarMark";
import { useCalendarChoices } from "@/components/modules/publicHolidays/data";
import { useTeams } from "@/components/modules/settings/modules/teams/hooks/useTeams/useTeams";
import { Combobox, type ComboboxOption } from "@/components/ui/Combobox";
import type { CalendarChoice, HolidayLineKind, HolidayWayRow } from "@/models/publicHolidays/holidayCalendars";
import { EMPLOYMENT_TYPES } from "@/models/user/employmentType";

type Query = { isLoading: boolean; isError: boolean; refetch: () => unknown };

/** What an open list shows while its options are on their way, or did not come. */
export const useListState = () => {
  const t = useTranslations("common");
  return function listState(query: Query): ReactNode {
    return query.isLoading ? (
      <div className="flex justify-center py-6"><NodRing size="md" /></div>
    ) : query.isError ? (
      <div role="alert" className="flex justify-center py-4">
        <Button
          type="button"
          variant="link"
          size="sm"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => void query.refetch()}
        >
          {t("actions.retry")}
        </Button>
      </div>
    ) : undefined;
  };
};

export type PickedPlace = { ref: string; name: string; choice: CalendarChoice | null };
type PickerProps = {
  label: string;
  /** Places that have a line already. */
  taken: Set<string>;
  onPick: (place: PickedPlace) => void;
};

/** A field that opens as soon as it appears: the reader has just asked for it. */
const OpenList: FC<{
  label: string;
  options: ComboboxOption[];
  listState?: ReactNode;
  onPick: (ref: string, name: string) => void;
}> = ({ label, options, listState, onPick }) => {
  const [open, setOpen] = useState(true);
  return (
    <Combobox
      aria-label={label}
      options={options}
      value={null}
      onChange={(ref) => {
        const option = options.find((one) => one.value === ref);
        if (option) onPick(option.value, option.label);
      }}
      open={open}
      onOpenChange={setOpen}
      listState={listState}
    />
  );
};

const TeamPicker: FC<PickerProps> = ({ label, taken, onPick }) => {
  const teams = useTeams();
  const listState = useListState();
  return (
    <OpenList
      label={label}
      options={(teams.data ?? [])
        .filter((team) => team.status === "ACTIVE" && !taken.has(team.id))
        .map((team) => ({ value: team.id, label: team.name }))}
      listState={listState(teams)}
      onPick={(ref, name) => onPick({ ref, name, choice: null })}
    />
  );
};

const CountryPicker: FC<PickerProps> = ({ label, taken, onPick }) => {
  const choices = useCalendarChoices();
  const listState = useListState();
  return (
    <OpenList
      label={label}
      options={(choices.data?.countries ?? [])
        .filter((country) => !taken.has(country.code))
        .map((country) => ({
          value: country.code,
          label: country.name,
          keywords: country.code,
          icon: <CalendarMark calendar={{ icon: null, countryCode: country.code }} />,
        }))}
      listState={listState(choices)}
      onPick={(ref, name) => onPick({ ref, name, choice: { kind: "COUNTRY", countryCode: ref } })}
    />
  );
};

/** Whom a new line of the mix is about. */
export const PlacePicker: FC<PickerProps & { kind: HolidayLineKind; offices: HolidayWayRow[] }> = ({ kind, offices, ...props }) => {
  const tCommon = useTranslations("common");
  if (kind === "TEAM") return <TeamPicker {...props} />;
  if (kind === "COUNTRY") return <CountryPicker {...props} />;
  const { label, taken, onPick } = props;
  if (kind === "OFFICE") {
    return (
      <OpenList
        label={label}
        options={offices.filter((office) => !taken.has(office.ref)).map((office) => ({ value: office.ref, label: office.name }))}
        onPick={(ref, name) => onPick({ ref, name, choice: offices.find((office) => office.ref === ref)?.choice ?? null })}
      />
    );
  }
  return (
    <OpenList
      label={label}
      options={EMPLOYMENT_TYPES.filter((type) => !taken.has(type.id)).map((type) => ({ value: type.id, label: tCommon(type.labelKey) }))}
      onPick={(ref, name) => onPick({ ref, name, choice: null })}
    />
  );
};

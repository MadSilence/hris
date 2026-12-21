"use client";

import { FC, useMemo } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { SearchBox } from "@/components/ui/SearchBox";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { FilterPopover } from "@/components/audience/FilterPopover";
import { AppliedFilterChip } from "@/components/audience/AppliedFilterChips";
import type { AudienceField } from "@/components/audience/fieldCatalog";
import type { FieldDTO, FilterDTO } from "@/models/user/fields";
import type { CompanyCalendarGrouping } from "@/models/calendar";
import { GroupControl, filterChipsShown } from "@/components/ui/Grouping";
import type { BoardScale } from "@/components/modules/calendar/lib/boardGeometry";
import { MY_TEAM_FILTER, splitMyTeam } from "@/components/modules/calendar/lib/myTeam";

/**
 * The person of `?person=` as a condition: "Person **Rūta Jonaitė**", the name read the way a "Manager" filter
 * reads it — through the people catalogue. Not a filter the server knows: the board shows that one person instead.
 */
export const usePersonField = (): AudienceField => {
  const t = useTranslations("calendar");
  return useMemo<AudienceField>(
    () => ({
      key: "person",
      label: t("toolbar.person"),
      operators: ["eq"],
      valueSource: "people",
      group: "System",
    }),
    [t],
  );
};

/** "My team" as a condition: a chip of its own, outside the filter builder, which has no field for it. */
export const useMyTeamField = (): AudienceField => {
  const t = useTranslations("calendar");
  return useMemo<AudienceField>(
    () => ({
      key: MY_TEAM_FILTER.field,
      label: t("views.myTeam"),
      operators: ["eq"],
      valueSource: "freeText",
      group: "System",
    }),
    [t],
  );
};

/**
 * How many filter chips the toolbar shows before "+N more": one, so the toolbar keeps to one line, and a picked Group
 * pill or the person's chip takes it.
 */
export const calendarChipsShown = ({
  grouped,
  person,
}: {
  grouped: boolean;
  person: boolean;
}): number => filterChipsShown(1, { grouped, person });

type Props = {
  query: string;
  onQueryChange: (next: string) => void;

  fields: FieldDTO[] | undefined;
  filters: FilterDTO[];
  onFiltersChange: (next: FilterDTO[]) => void;

  /** One person's board (`?person=`): their chip, which clears it. */
  person: string | null;
  onClearPerson: () => void;

  /** Null is a flat board. */
  grouping: CompanyCalendarGrouping | null;
  /** What this reader may group by — a company-wide read on the field. */
  groupingOptions: CompanyCalendarGrouping[];
  onGroupingChange: (next: CompanyCalendarGrouping | null) => void;

  scale: BoardScale;
  onScaleChange: (next: BoardScale) => void;
  onToday: () => void;
  /** Opens the list of everybody's requests; absent for a reader who sees only their own. */
  onRequests?: () => void;
};

/**
 * The board's toolbar: search, Filter with its chips, then Group, Today and Week / Month. No period arrows: the board
 * scrolls sideways without end.
 */
export const CompanyCalendarToolbar: FC<Props> = ({
  query,
  onQueryChange,
  fields,
  filters,
  onFiltersChange,
  person,
  onClearPerson,
  grouping,
  groupingOptions,
  onGroupingChange,
  scale,
  onScaleChange,
  onToday,
  onRequests,
}) => {
  const t = useTranslations("calendar");
  const tAccess = useTranslations("access");
  const tCommon = useTranslations("common");
  const personField = usePersonField();
  const myTeamField = useMyTeamField();
  const { myTeam, rest } = splitMyTeam(filters);

  return (
    <div className="flex flex-none flex-wrap items-center gap-2">
      <SearchBox
        searchIn="people"
        size="md"
        fullWidth
        className="w-[260px]"
        value={query}
        onChange={onQueryChange}
      />

      {/* The people table's filter builder and DSL. Field access is enforced under the seam: filtering on a field you
          cannot read is a way of reading it. */}
      <FilterPopover
        fields={fields ?? []}
        value={rest}
        onChange={(next) => onFiltersChange(myTeam ? [MY_TEAM_FILTER, ...next] : next)}
        chipsShown={calendarChipsShown({
          grouped: grouping !== null,
          person: person !== null || myTeam,
        })}
      />

      {myTeam ? (
        <AppliedFilterChip
          filter={MY_TEAM_FILTER}
          field={myTeamField}
          dto={null}
          onRemove={() => onFiltersChange(rest)}
        />
      ) : null}

      {person ? (
        <>
          <AppliedFilterChip
            filter={{ field: "person", op: "eq", value: person }}
            field={personField}
            dto={null}
            onRemove={onClearPerson}
          />
          {filters.length === 0 ? (
            <Button type="button" variant="ghost" size="sm" onClick={onClearPerson}>
              {tAccess("audience.filter.clearAll")}
            </Button>
          ) : null}
        </>
      ) : null}

      <span className="flex-1" />

      {groupingOptions.length > 0 || grouping !== null ? (
        <GroupControl grouping={grouping} options={groupingOptions} onChange={onGroupingChange} />
      ) : null}

      {onRequests ? (
        <Button type="button" variant="secondary" size="sm" onClick={onRequests}>
          {t("toolbar.requests")}
        </Button>
      ) : null}

      <Button type="button" variant="secondary" size="sm" onClick={onToday}>
        {tCommon("values.today")}
      </Button>

      <SegmentedControl<BoardScale>
        aria-label={t("toolbar.scale")}
        fill={false}
        value={scale}
        onChange={onScaleChange}
        options={[
          { value: "week", label: t("toolbar.week") },
          { value: "month", label: t("toolbar.month") },
        ]}
      />
    </div>
  );
};

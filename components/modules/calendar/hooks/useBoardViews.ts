"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { useTranslations } from "next-intl";
import { useAccess } from "@/components/auth/useAccess";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import type { ViewPill } from "@/components/ui/SavedViews";
import {
  useCalendarViewMutations,
  useCalendarViews,
} from "@/components/modules/calendar/hooks/useCalendarViews";
import { useCompanyCalendarViewCounts } from "@/components/modules/calendar/hooks/useCompanyCalendar";
import type { BoardAddress } from "@/components/modules/calendar/hooks/useBoardAddress";
import { BUILT_IN_VIEWS } from "@/components/modules/calendar/lib/calendarUrlState";
import { parseCalendarGrouping } from "@/components/modules/calendar/lib/grouping";
import { MY_TEAM_FILTER } from "@/components/modules/calendar/lib/myTeam";
import { showError } from "@/lib/errors/errorToast";
import { hasReports } from "@/models/access";
import type { CompanyCalendarGrouping } from "@/models/calendar";
import type { CalendarView } from "@/models/calendarView";
import type { FilterDTO } from "@/models/user/fields";

/** "My team" is offered to whoever has one: a manager, or somebody in a team. */
const myTeamFilter = (managesPeople: boolean, teamIds: string[]): FilterDTO[] | null =>
  managesPeople || teamIds.length > 0 ? [MY_TEAM_FILTER] : null;

/** The views row: "Everyone" and "My team" are built in; the reader's own are stored, in their order. */
export const useBoardViews = (
  address: BoardAddress,
  changeGrouping: (next: CompanyCalendarGrouping | null) => void,
) => {
  const t = useTranslations("calendar");
  const tCommon = useTranslations("common");
  const { initial, scale, changeScale, filters, setFilters, grouping, setPerson, activeView, setActiveView } = address;
  const { data: views } = useCalendarViews();
  const mutations = useCalendarViewMutations();
  const { user: meUser } = useCurrentUser();
  const { access } = useAccess();
  const managesPeople = hasReports(access);
  const myTeamIds = useMemo(() => (meUser?.teams ?? []).map((team) => team.id), [meUser?.teams]);
  const myTeam = useMemo(() => myTeamFilter(managesPeople, myTeamIds), [managesPeople, myTeamIds]);

  const builtIns = useMemo<ViewPill<CalendarView>[]>(
    () => [
      { id: BUILT_IN_VIEWS.everyone, name: tCommon("savedViews.everyone") },
      ...(myTeam ? [{ id: BUILT_IN_VIEWS.myTeam, name: t("views.myTeam") }] : []),
    ],
    [t, tCommon, myTeam],
  );
  const savedViews = useMemo(() => views ?? [], [views]);
  // The count beside each view: the people its filters show, within the reader's own scope.
  const viewFilters = useMemo(
    () => [
      { id: BUILT_IN_VIEWS.everyone, filters: [] as FilterDTO[] },
      ...(myTeam ? [{ id: BUILT_IN_VIEWS.myTeam, filters: myTeam }] : []),
      ...savedViews.map((v) => ({ id: v.id, filters: v.payload?.filters ?? [] })),
    ],
    [myTeam, savedViews],
  );
  const counts = useCompanyCalendarViewCounts(viewFilters);

  // A view reopens in the shape it was saved in; a view saved before grouping existed carries no key: flat.
  const applyView = useCallback(
    (id: string) => {
      setPerson(null);
      setActiveView(id);
      if (id === BUILT_IN_VIEWS.everyone) {
        setFilters([]);
        return;
      }
      if (id === BUILT_IN_VIEWS.myTeam) {
        setFilters(myTeam ?? []);
        return;
      }
      const view = savedViews.find((v) => v.id === id);
      if (!view) return;
      setFilters(view.payload?.filters ?? []);
      if (view.payload?.density && view.payload.density !== scale)
        changeScale(view.payload.density);
      changeGrouping(parseCalendarGrouping(view.payload?.grouping));
    },
    [savedViews, myTeam, scale, changeScale, changeGrouping, setPerson, setActiveView, setFilters],
  );

  // A link that names a view: "My team" once the reader's people are known; one of their own once the views are. Only
  // the filters are taken from it: the scale and the grouping are the address's, which may have moved on from the view.
  const appliedFromLink = useRef(false);
  useEffect(() => {
    if (appliedFromLink.current || !initial.view || initial.filters.length > 0) return;
    if (initial.view === BUILT_IN_VIEWS.myTeam && myTeam) {
      appliedFromLink.current = true;
      setFilters(myTeam);
      return;
    }
    const linked = views?.find((v) => v.id === initial.view);
    if (linked) {
      appliedFromLink.current = true;
      setFilters(linked.payload?.filters ?? []);
    }
  }, [initial, myTeam, views, setFilters]);

  const saveView = (name: string) =>
    mutations.create.mutate(
      { name, payload: { filters, density: scale, grouping } },
      { onSuccess: (created) => setActiveView(created.id), onError: showError },
    );
  const renameView = (view: CalendarView, name: string) =>
    mutations.update.mutate({ id: view.id, name, payload: view.payload }, { onError: showError });
  const deleteView = async (view: CalendarView) => {
    if ((await mutations.remove.hold(view)) && view.id === activeView) applyView(BUILT_IN_VIEWS.everyone);
  };
  const reorderViews = (ids: string[]) => mutations.reorder.mutate(ids, { onError: showError });

  return {
    builtIns,
    savedViews,
    counts,
    activeName:
      activeView === null
        ? null
        : ([...builtIns, ...savedViews].find((v) => v.id === activeView)?.name ?? null),
    applyView,
    saveView,
    renameView,
    deleteView,
    reorderViews,
    busy: mutations.create.isPending || mutations.remove.isPending || mutations.update.isPending,
  };
};

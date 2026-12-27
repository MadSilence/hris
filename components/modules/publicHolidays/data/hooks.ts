"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { USER_PUBLIC_HOLIDAYS_QUERY_KEY } from "@/components/modules/calendar/hooks/useUserPublicHolidays/useUserPublicHolidays";
import { holidayKeys, PUBLIC_HOLIDAYS_QUERY_KEY } from "./keys";
import { holidayCalendarsService as service } from "./holidayCalendarsService";
import * as actions from "./actions";
import type { ActionResult } from "@/lib/errors/withActionError";
import type { CompanyDayOffInput, SaveHolidayWay } from "@/models/publicHolidays/holidayCalendars";
import { isSavedElsewhere } from "@/lib/errors/savedElsewhere";
import { unwrapAction } from "@/lib/errors/unwrapAction";

/** Everything a calendar, a holiday or a company day off changes: these screens, and people's own days. */
export const useInvalidateHolidays = () => {
  const client = useQueryClient();
  return () =>
    Promise.all(
      [PUBLIC_HOLIDAYS_QUERY_KEY, USER_PUBLIC_HOLIDAYS_QUERY_KEY].map((key) =>
        client.invalidateQueries({ queryKey: [key] }),
      ),
    );
};

export const useHolidayCalendars = (enabled = true) =>
  useQuery({ queryKey: holidayKeys.calendars(), queryFn: service.list, enabled });

export const useHolidayCalendar = (id: string) =>
  useQuery({ queryKey: holidayKeys.calendar(id), queryFn: () => service.getById(id), enabled: Boolean(id) });

export const useCalendarChoices = (enabled = true) =>
  useQuery({ queryKey: holidayKeys.choices(), queryFn: service.choices, enabled });

export const useCalendarRemoval = (id: string | null) =>
  useQuery({ queryKey: holidayKeys.removal(id), queryFn: () => service.removal(id as string), enabled: id !== null });

export const useCalendarHolders = (id: string) =>
  useQuery({ queryKey: holidayKeys.holders(id), queryFn: () => service.holders(id) });

export const useCalendarHolidays = (id: string, year?: number, enabled = true) =>
  useQuery({ queryKey: holidayKeys.holidays(id, year), queryFn: () => service.holidays(id, year), enabled });

export const useHolidayDeleteImpact = (id: string, holidayId: string | null) =>
  useQuery({
    queryKey: holidayKeys.holidayDeleteImpact(id, holidayId),
    queryFn: () => service.holidayDeleteImpact(id, holidayId as string),
    enabled: holidayId !== null,
  });

/** The calendar an office gives, for a reader who may look at calendars and not change them. */
export const useOfficeHolidayCalendar = (officeId: string, enabled: boolean) =>
  useQuery({ queryKey: holidayKeys.ofOffice(officeId), queryFn: () => service.ofOffice(officeId), enabled });

export const useHolidayWay = (enabled = true) =>
  useQuery({ queryKey: holidayKeys.way(), queryFn: service.way, enabled });

/** `null` asks nothing. */
export const useHolidayWayPreview = (body: SaveHolidayWay | null) =>
  useQuery({
    queryKey: holidayKeys.wayPreview(body),
    queryFn: () => service.previewWay(body as SaveHolidayWay),
    enabled: body !== null,
  });

export const useCompanyDaysOff = (year?: number) =>
  useQuery({ queryKey: holidayKeys.companyDaysOff(year), queryFn: () => service.companyDaysOff(year) });

/** `null` asks nothing: the form is not complete yet. */
export const useCompanyDayImpact = (body: CompanyDayOffInput | null) =>
  useQuery({
    queryKey: holidayKeys.companyDayImpact(body),
    queryFn: () => service.companyDayImpact(body as CompanyDayOffInput),
    enabled: body !== null,
  });

export const useCompanyDayDeleteImpact = (day: { id: string; year: number } | null) =>
  useQuery({
    queryKey: holidayKeys.companyDayDeleteImpact(day),
    queryFn: () => service.companyDayDeleteImpact(day!.id, day!.year),
    enabled: day !== null,
  });

export const usePersonHolidayCalendar = (userId: string, enabled = true) =>
  useQuery({ queryKey: holidayKeys.person(userId), queryFn: () => service.ofPerson(userId), enabled });

type Actions = typeof actions;
type Result<K extends keyof Actions> = Awaited<ReturnType<Actions[K]>> extends { data?: infer T } ? T : never;

/** A write by its action's name: a refusal rejects with the server's code and fields, a success re-reads the holidays. */
export const useHolidayMutation = <K extends keyof Actions>(name: K) => {
  const invalidate = useInvalidateHolidays();
  return useMutation({
    mutationFn: async (args: Parameters<Actions[K]>) => {
      const action = actions[name] as unknown as (...a: Parameters<Actions[K]>) => Promise<ActionResult<Result<K>>>;
      return unwrapAction(await action(...args));
    },
    onSuccess: () => invalidate(),
    // The page keeps what was typed and needs what the colleague saved.
    onError: (refusal) => (isSavedElsewhere(refusal) ? invalidate() : undefined),
  });
};

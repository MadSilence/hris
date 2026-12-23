"use server";

import type { CreateResponse } from "@/api/models/misc";
import type {
  CalendarPlace,
  CopyHolidayCalendarRequest,
  CreateHolidayCalendarRequest,
  UpdateHolidayCalendarRequest,
} from "@/api/modules/publicHolidays/calendars/clients";
import { hrisPublicHolidayCalendarsService as calendars } from "@/api/modules/publicHolidays/calendars/services";
import { hrisCompanyDaysOffService as daysOff } from "@/api/modules/publicHolidays/companyDaysOff";
import { hrisPublicHolidaysService as holidays } from "@/api/modules/publicHolidays/holidays/services";
import { ActionStatus } from "@/components/models/ActionStatus";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";
import type {
  CalendarChoice,
  CompanyDayOffInput,
  HolidayInput,
  SaveHolidayWay,
} from "@/models/publicHolidays/holidayCalendars";

const run = async <T>(name: string, write: () => Promise<T>): Promise<ActionResult<T>> => {
  try {
    return { status: ActionStatus.SUCCESS, data: await write() };
  } catch (error) {
    return toActionError(error, name);
  }
};

export async function addCountryCalendarsAction(places: CalendarPlace[]): Promise<ActionResult<string[]>> {
  return run("addCountryCalendarsAction", () => calendars.addCountries(places));
}

export async function createHolidayCalendarAction(body: CreateHolidayCalendarRequest): Promise<ActionResult<CreateResponse>> {
  return run("createHolidayCalendarAction", () => calendars.create(body));
}

export async function copyHolidayCalendarAction(id: string, body: CopyHolidayCalendarRequest): Promise<ActionResult<CreateResponse>> {
  return run("copyHolidayCalendarAction", () => calendars.copy(id, body));
}

export async function updateHolidayCalendarAction(id: string, body: UpdateHolidayCalendarRequest): Promise<ActionResult<void>> {
  return run("updateHolidayCalendarAction", () => calendars.update(id, body));
}

export async function saveHolidayWayAction(body: SaveHolidayWay): Promise<ActionResult<void>> {
  return run("saveHolidayWayAction", () => calendars.saveWay(body));
}

export async function setPersonHolidayCalendarAction(userId: string, choice: CalendarChoice): Promise<ActionResult<void>> {
  return run("setPersonHolidayCalendarAction", () => calendars.setPerson(userId, choice));
}

export async function addHolidaysAction(calendarId: string, input: HolidayInput[]): Promise<ActionResult<void>> {
  return run("addHolidaysAction", () => holidays.add(calendarId, input));
}

export async function updateHolidayAction(calendarId: string, holidayId: string, body: HolidayInput & { version: number }): Promise<ActionResult<void>> {
  return run("updateHolidayAction", () => holidays.update(calendarId, holidayId, body));
}

export async function deleteHolidayAction(calendarId: string, holidayId: string, version: number): Promise<ActionResult<void>> {
  return run("deleteHolidayAction", () => holidays.delete(calendarId, holidayId, version));
}

export async function copyLastYearAction(calendarId: string, year: number): Promise<ActionResult<void>> {
  return run("copyLastYearAction", () => holidays.copyLastYear(calendarId, year));
}

export async function createCompanyDayOffAction(body: CompanyDayOffInput): Promise<ActionResult<void>> {
  return run("createCompanyDayOffAction", () => daysOff.create(body));
}

export async function updateCompanyDayOffAction(id: string, body: CompanyDayOffInput): Promise<ActionResult<void>> {
  return run("updateCompanyDayOffAction", () => daysOff.update(id, body));
}

export async function deleteCompanyDayOffAction(id: string, year: number, version: number): Promise<ActionResult<void>> {
  return run("deleteCompanyDayOffAction", () => daysOff.delete(id, year, version));
}

/** Gives each of them the task "Add your home address" and its email. */
export async function askForAddressAction(personIds: string[]): Promise<ActionResult<void>> {
  return run("askForAddressAction", () => calendars.askForAddress(personIds));
}

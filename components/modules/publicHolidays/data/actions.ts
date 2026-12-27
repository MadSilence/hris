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
import { runAction, type ActionResult } from "@/lib/errors/withActionError";
import type {
  CalendarChoice,
  CompanyDayOffInput,
  HolidayInput,
  SaveHolidayWay,
} from "@/models/publicHolidays/holidayCalendars";

export async function addCountryCalendarsAction(places: CalendarPlace[]): Promise<ActionResult<string[]>> {
  return runAction("addCountryCalendarsAction", () => calendars.addCountries(places));
}

export async function createHolidayCalendarAction(body: CreateHolidayCalendarRequest): Promise<ActionResult<CreateResponse>> {
  return runAction("createHolidayCalendarAction", () => calendars.create(body));
}

export async function copyHolidayCalendarAction(id: string, body: CopyHolidayCalendarRequest): Promise<ActionResult<CreateResponse>> {
  return runAction("copyHolidayCalendarAction", () => calendars.copy(id, body));
}

export async function updateHolidayCalendarAction(id: string, body: UpdateHolidayCalendarRequest): Promise<ActionResult<void>> {
  return runAction("updateHolidayCalendarAction", () => calendars.update(id, body));
}

export async function saveHolidayWayAction(body: SaveHolidayWay): Promise<ActionResult<void>> {
  return runAction("saveHolidayWayAction", () => calendars.saveWay(body));
}

export async function setPersonHolidayCalendarAction(userId: string, choice: CalendarChoice): Promise<ActionResult<void>> {
  return runAction("setPersonHolidayCalendarAction", () => calendars.setPerson(userId, choice));
}

export async function addHolidaysAction(calendarId: string, input: HolidayInput[]): Promise<ActionResult<void>> {
  return runAction("addHolidaysAction", () => holidays.add(calendarId, input));
}

export async function updateHolidayAction(calendarId: string, holidayId: string, body: HolidayInput & { version: number }): Promise<ActionResult<void>> {
  return runAction("updateHolidayAction", () => holidays.update(calendarId, holidayId, body));
}

export async function deleteHolidayAction(calendarId: string, holidayId: string, version: number): Promise<ActionResult<void>> {
  return runAction("deleteHolidayAction", () => holidays.delete(calendarId, holidayId, version));
}

export async function copyLastYearAction(calendarId: string, year: number): Promise<ActionResult<void>> {
  return runAction("copyLastYearAction", () => holidays.copyLastYear(calendarId, year));
}

export async function createCompanyDayOffAction(body: CompanyDayOffInput): Promise<ActionResult<void>> {
  return runAction("createCompanyDayOffAction", () => daysOff.create(body));
}

export async function updateCompanyDayOffAction(id: string, body: CompanyDayOffInput): Promise<ActionResult<void>> {
  return runAction("updateCompanyDayOffAction", () => daysOff.update(id, body));
}

export async function deleteCompanyDayOffAction(id: string, year: number, version: number): Promise<ActionResult<void>> {
  return runAction("deleteCompanyDayOffAction", () => daysOff.delete(id, year, version));
}

/** Gives each of them the task "Add your home address" and its email. */
export async function askForAddressAction(personIds: string[]): Promise<ActionResult<void>> {
  return runAction("askForAddressAction", () => calendars.askForAddress(personIds));
}

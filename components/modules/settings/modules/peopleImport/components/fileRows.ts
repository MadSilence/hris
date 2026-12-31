import type { useTranslations } from "next-intl";
import type { PeopleImportDTO, PeopleImportRowDTO } from "@/api/modules/peopleImport/dto";
import { errorCodes } from "@/lib/errors/codes";
import { fieldLabel } from "./fieldLabel";

export type Column = { index: number; field: string; header: string };

/** The columns that go somewhere, in the file's order, named as the fields they fill. */
export const columnsOf = (file: PeopleImportDTO, t: ReturnType<typeof useTranslations<"peopleImport">>): Column[] => {
  const fields = new Map(file.fields.map((field) => [field.id, field]));
  return Object.entries(file.mapping)
    .map(([index, id]) => {
      const field = fields.get(id);
      return { index: Number(index), field: id, header: field ? fieldLabel(t, field) : file.headers[Number(index)] };
    })
    .sort((a, b) => a.index - b.index);
};

export const cellOf = (row: PeopleImportRowDTO, column: Column | undefined): string =>
  (column && row.cells[column.index]) || "";

/** What names are compared by, as the server compares them. */
export const nameKey = (name: string): string => name.trim().replace(/\s+/g, " ").toLowerCase();

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

/** A date the file states beyond doubt; written any other way it stays as it was typed. */
export const isDay = (value: string): boolean => ISO_DAY.test(value);

export type PeopleTab = "main" | "job" | "personal" | "other";

const TAB_FIELDS: Record<Exclude<PeopleTab, "other">, string[]> = {
  main: ["sys:email", "sys:hire_date", "sys:department", "sys:team", "sys:manager"],
  job: ["sys:job", "sys:level", "sys:office", "sys:legal_entity", "sys:employment_type", "sys:contract_end", "sys:probation_end"],
  personal: ["sys:preferred_name", "sys:pronouns", "sys:gender", "sys:date_of_birth"],
};

export const FIRST_NAME = "sys:first_name";
export const LAST_NAME = "sys:last_name";

/** The people's columns by tab, the names apart: they stand beside every tab. A tab with nothing in it is not there. */
export const peopleTabs = (columns: Column[]): { tab: PeopleTab; columns: Column[] }[] => {
  const rest = columns.filter((column) => column.field !== FIRST_NAME && column.field !== LAST_NAME);
  const known = Object.entries(TAB_FIELDS).map(([tab, fields]) => ({
    tab: tab as PeopleTab,
    columns: fields.flatMap((field) => rest.filter((column) => column.field === field)),
  }));
  const placed = new Set(known.flatMap((one) => one.columns));
  return [...known, { tab: "other" as const, columns: rest.filter((column) => !placed.has(column)) }].filter((one) => one.columns.length > 0);
};

/** Leads nobody was found for: cleared all at once, they are set on the unit later. */
export const unknownLeads = (rows: PeopleImportRowDTO[]) =>
  rows.flatMap((row) =>
    row.errors
      .filter((error) => error.code === errorCodes.peopleImport.LEAD_NOT_FOUND && error.column !== null)
      .map((error) => ({ rowNumber: row.rowNumber, column: error.column as number, value: null })));

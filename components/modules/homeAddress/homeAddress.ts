import { countryCode } from "@/models/attribute/managedCatalogs";
import type { ObjectRecord } from "@/models/attribute/objectFields";
import type { AttributeKey } from "@/models/attribute/systemKeys";

export const isHomeAddress = (field: { systemKey?: AttributeKey | null }): boolean => field.systemKey === "HOME_ADDRESS";

/** The address inside a stored value, which is a list of one record. */
export const homeAddressOf = (value: unknown): ObjectRecord =>
  (Array.isArray(value) ? (value[0] as ObjectRecord | undefined) : undefined) ?? {};

export const partOf = (address: ObjectRecord, key: string): string => (address[key] == null ? "" : String(address[key]));

/** An address counts as given once it says the country. */
export const hasCountry = (value: unknown): boolean => countryCode(partOf(homeAddressOf(value), "country")) !== null;

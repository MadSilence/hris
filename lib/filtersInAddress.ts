import type { FilterDTO } from "@/models/user/fields";

/** Filters written as JSON into a link: only what has the shape of one is kept, anything else is dropped. */
export const readFilters = (raw: string | null): FilterDTO[] => {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.filter(
      (f): f is FilterDTO =>
        typeof f === "object" && f !== null && typeof (f as FilterDTO).field === "string" && typeof (f as FilterDTO).op === "string",
    );
  } catch {
    return [];
  }
};

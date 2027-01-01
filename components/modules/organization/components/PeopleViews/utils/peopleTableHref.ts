import type { FilterDTO } from "@/models/user/fields";

/** Organization › People on these filters: ordinary ones, which the reader can take off. */
export const peopleTableHref = (filters: FilterDTO[]): string =>
  `/organization/people?${new URLSearchParams({ f: JSON.stringify(filters) }).toString()}`;

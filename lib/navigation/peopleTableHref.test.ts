import type { FilterDTO } from "@/models/user/fields";
import { peopleTableHref } from "./peopleTableHref";
import { decodeTableState } from "@/components/modules/organization/components/PeopleViews/utils/tableUrlState";

it("a link to People is read back by the table as the filters it was made from", () => {
  const filters: FilterDTO[] = [
    { field: "attr:1234", op: "contains", value: "R&D + 50% = a?#, b" },
    { field: "sys:status", op: "eq", value: "ACTIVE" },
  ];
  const [path, query] = peopleTableHref(filters).split("?");
  expect(path).toBe("/organization/people");
  expect(decodeTableState(new URLSearchParams(query)).filters).toEqual(filters);
});

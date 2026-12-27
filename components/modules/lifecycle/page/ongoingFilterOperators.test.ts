/**
 * The Ongoing page filters its cards in the browser, by the same meaning of every operator as the People table. The meaning
 * is the backend's table of cases, so this is skipped, by name, where the backend is not checked out beside this repository.
 */
import fs from "fs";
import path from "path";
import { operatorsForField } from "@/components/audience/fieldCatalog";
import type { FilterDTO } from "@/models/user/fields";
import { aProcessSummary } from "@/test/fixtures/lifecycleProcess";
import { filterFields, matchesFilters, START_FIELD, TEAM_FIELD } from "./ongoingModel";

type Case = {
  kind: string; value: string | null; op: FilterDTO["op"]; operand?: string; to?: string; values?: string[];
  includeEmpty?: boolean; expect: "matches" | "does not match" | "refused";
};

const TABLE = path.resolve(__dirname, "../../../../../hris-api/src/test/resources/filter-operators.json");
const there = fs.existsSync(TABLE);
const all: Case[] = there ? JSON.parse(fs.readFileSync(TABLE, "utf8")) : [];
const fieldOf: Record<string, string> = { text: TEAM_FIELD, date: START_FIELD };
const offered = Object.fromEntries(
  filterFields([], { team: "Team", startDate: "Start date" }).map((field) => [field.id, operatorsForField(field)]),
);
/** What the page can be asked: its two fields and their operators; a refusal is the server's, a team's name is never blank. */
const cases = all.filter((one) =>
  fieldOf[one.kind] && offered[fieldOf[one.kind]].includes(one.op) && one.expect !== "refused" && one.value !== "",
);

(there ? it : it.skip)("the page reads every operator it offers as the table says (needs hris-api beside hris)", () => {
  const asked = Object.values(offered).reduce((sum, ops) => sum + ops.length, 0);
  expect(new Set(cases.map((one) => `${one.kind} ${one.op}`)).size).toBe(asked);

  const wrong = cases.filter((one) => {
    const process = aProcessSummary({
      targetTeam: one.kind === "text" ? (one.value ?? undefined) : undefined,
      anchorDate: one.kind === "date" ? (one.value ?? undefined) : undefined,
    });
    const filter: FilterDTO = {
      field: fieldOf[one.kind], op: one.op, value: one.operand, valueTo: one.to, values: one.values, includeEmpty: one.includeEmpty,
    };
    return matchesFilters(process, [filter]) !== (one.expect === "matches");
  });
  expect(wrong).toEqual([]);
});

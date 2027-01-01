import { hrisDepartmentsService } from "@/api/modules/departments/services";
import { jobFamilyService } from "@/api/modules/jobfamily/services/jobFamilyService";
import { jobLevelsService } from "@/api/modules/jobLevels/services";
import { jobsService } from "@/api/modules/jobs/services/jobsService";
import { legalEntityService } from "@/api/modules/legalEntity/services";
import { officeService } from "@/api/modules/office/services";
import { hrisTeamsService } from "@/api/modules/teams/services";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import { cut, NOT_VISIBLE, type Operation } from "../operation";

export const ORG_UNIT_KINDS = ["department", "team", "office", "legal_entity", "job", "job_family", "job_level"] as const;
type Kind = (typeof ORG_UNIT_KINDS)[number];

const load: Record<Kind, () => Promise<{ id: string; name: string }[]>> = {
  department: () => hrisDepartmentsService.list(),
  team: () => hrisTeamsService.list(),
  office: () => officeService.getOffices(),
  legal_entity: () => legalEntityService.getLegalEntities(),
  job: () => jobsService.listJobs(),
  job_family: async () => (await jobFamilyService.getJobFamilies()).filter((family) => !family.archived),
  job_level: () => jobLevelsService.listJobLevels(),
};

/** Id ↔ name of the organisation's units, so nothing that proposes a change carries an invented id. */
export const listOrgUnits = {
  name: "list_org_units",
  description: "Looks up departments, teams, offices, legal entities, jobs, job families or job levels (lowest first) by name, with their ids. The number of people in a department or team counts only those the asker may see: say so when you give it.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "none",
  inputSchema: {
    type: "object",
    properties: {
      kind: { type: "string", enum: ORG_UNIT_KINDS },
      query: { type: "string", maxLength: 200, description: "Part of the name." },
    },
    required: ["kind"],
    additionalProperties: false,
  },
  handler: async ({ kind, query }) => {
    const all = (await load[kind]()).map((u) => ({ id: u.id, name: u.name }));
    const q = query?.trim().toLowerCase();
    const found = q ? all.filter((u) => u.name.toLowerCase().includes(q)) : all;
    return cut(await withShape(kind, found));
  },
} satisfies Operation<{ kind: Kind; query?: string }>;

type Unit = { id: string; name: string };
type ShapedUnit = Unit & { parentId?: string | null; head?: string | null; people?: number };

/**
 * Departments and teams as the org chart draws them — the unit above, the head, how many people — when the reader may
 * read the chart; the bare names otherwise, since the lookup is still the answer.
 */
const withShape = async (kind: Kind, units: Unit[]): Promise<ShapedUnit[]> => {
  if (kind !== "department" && kind !== "team") return units;
  const chart = await hrisApiUsersService.orgChartUnits(kind === "department" ? "DEPARTMENT" : "TEAM").catch(() => null);
  if (!chart) return units;
  const byId = new Map(chart.map((u) => [u.id, u]));
  return units.map((unit) => {
    const shape = byId.get(unit.id);
    if (!shape) return unit;
    return {
      ...unit,
      parentId: shape.parentId,
      head: shape.leadHidden ? NOT_VISIBLE : (shape.lead?.name ?? null),
      people: shape.totalPeople,
    };
  });
};

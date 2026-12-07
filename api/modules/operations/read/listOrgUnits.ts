import { hrisDepartmentsService } from "@/api/modules/departments/services";
import { jobsService } from "@/api/modules/jobs/services/jobsService";
import { legalEntityService } from "@/api/modules/legalEntity/services";
import { officeService } from "@/api/modules/office/services";
import { hrisTeamsService } from "@/api/modules/teams/services";
import { cut, type Operation } from "../operation";

const KINDS = ["department", "team", "office", "legal_entity", "job"] as const;
type Kind = (typeof KINDS)[number];

const load: Record<Kind, () => Promise<{ id: string; name: string }[]>> = {
  department: () => hrisDepartmentsService.list(),
  team: () => hrisTeamsService.list(),
  office: () => officeService.getOffices(),
  legal_entity: () => legalEntityService.getLegalEntities(),
  job: () => jobsService.listJobs(),
};

/** R8 — id ↔ name of the organisation's units, so nothing that proposes a change carries an invented id. */
export const listOrgUnits: Operation<{ kind: Kind; query?: string }> = {
  name: "list_org_units",
  description: "Looks up departments, teams, offices, legal entities or jobs by name, with their ids.",
  kind: "read",
  doors: ["panel", "mcp"],
  inputSchema: {
    type: "object",
    properties: {
      kind: { type: "string", enum: KINDS },
      query: { type: "string", maxLength: 200, description: "Part of the name." },
    },
    required: ["kind"],
    additionalProperties: false,
  },
  handler: async ({ kind, query }) => {
    const all = (await load[kind]()).map((u) => ({ id: u.id, name: u.name }));
    const q = query?.trim().toLowerCase();
    const found = q ? all.filter((u) => u.name.toLowerCase().includes(q)) : all;
    return cut(found);
  },
};

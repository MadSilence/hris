import { GRID_LEVELS, GRID_THINGS, GRID_WHO } from "@/api/modules/roles/access/roleGrid";

/** The boxes a role tool sets, the same for a new role and for a change to one. */
export const GIVES_SCHEMA = {
  type: "array",
  minItems: 1,
  maxItems: 40,
  items: {
    type: "object",
    properties: {
      thing: { type: "string", enum: [...GRID_THINGS] },
      who: { type: "string", enum: [...GRID_WHO] },
      level: { type: "string", enum: [...GRID_LEVELS] },
    },
    required: ["thing", "who", "level"],
    additionalProperties: false,
  },
} as const;

export const GIVES_WORDS =
  " Each entry of gives is one box of the role's page: a thing, whose records, and the level. who: own, reports (direct only), reportsBelow (everyone below them), team (for Team lead: the teams they lead), department, departmentSub (with its sub-departments), company (everyone). Things that are not about people — news, templates, offices, roles, logs and the like — take company only. A level holds the ones under it; none takes the box away. Give the least that does what was said, and nothing that was not.";

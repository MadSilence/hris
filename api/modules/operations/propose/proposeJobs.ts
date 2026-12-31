import { jobsKind } from "@/api/modules/proposals/kinds";
import { LIST_LIMIT } from "../operation";
import { proposing } from "./proposing";

const NAME = { type: "string", maxLength: 255 } as const;

export const proposeJobs = proposing(jobsKind, {
  health: "none",
  description:
    "Proposes jobs for the job catalog — new job families, one job or several with the levels each is open at, and the people who get them — and shows it all as one card. Nothing changes until the person presses Apply. Families, jobs and levels are given by name: one that exists is used, one that does not is added, so look first (list_org_units with job, job_family, job_level) and write an existing name exactly. A job that exists only gains the levels it lacks. Levels are the company's one ladder: only names from list_org_units job_level, unless the company has none yet — then the ones given become the ladder, so list them lowest first. personIds from search_people. It renames, archives and deletes nothing.",
  inputSchema: {
    type: "object",
    properties: {
      families: { type: "array", description: "Job families to add with no job in them yet.", items: NAME, maxItems: LIST_LIMIT },
      jobs: {
        type: "array",
        maxItems: LIST_LIMIT,
        items: {
          type: "object",
          properties: {
            name: { ...NAME, description: "The job without its level: Engineer, not Senior Engineer." },
            family: { ...NAME, description: "The job family it belongs to." },
            levels: { type: "array", description: "Levels to open the job at, lowest first.", items: NAME, maxItems: LIST_LIMIT },
            people: {
              type: "array",
              description: "Who gets this job; the level is needed when the job has levels.",
              maxItems: LIST_LIMIT,
              items: {
                type: "object",
                properties: { personId: { type: "string", format: "uuid" }, level: NAME },
                required: ["personId"],
                additionalProperties: false,
              },
            },
          },
          required: ["name", "family"],
          additionalProperties: false,
        },
      },
      effectiveFrom: { type: "string", format: "date", description: "When people get their jobs; today when not given." },
    },
    additionalProperties: false,
  },
});

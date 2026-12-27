import { errorCodes } from "@/lib/errors/codes";
import { hrisApiAssignmentsService } from "@/api/modules/assignments/services/hrisAssignmentsService";
import { jobFamilyService } from "@/api/modules/jobfamily/services/jobFamilyService";
import { jobLevelsService } from "@/api/modules/jobLevels/services";
import { jobRolesService } from "@/api/modules/jobRoles/jobRolesService";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import { ApiError } from "@/components/clients/exceptions";
import { canAccess, type ResourceCode } from "@/models/access";
import { positionName, type Job, type JobFamily, type JobLevel } from "@/models/job";
import { phrase, type Words } from "@/models/proposals/proposalWords";
import { displayName } from "@/models/user/personName";
import type { ProposalChange, ProposalPreview, ProposalRefusal } from "../dto";
import type { ProposalKind } from "./proposalKind";

export type JobToHave = {
  name: string;
  family: string;
  levels?: string[];
  people?: { personId: string; level?: string }[];
};

/** Everything is said by name: a job and the family it goes into may both be new. */
export type JobsArgs = { families?: string[]; jobs?: JobToHave[]; effectiveFrom?: string };

const key = (name: string) => name.trim().toLowerCase();
const same = (a: string, b: string) => key(a) === key(b);

const distinct = (names: string[]): string[] => [...new Map(names.map((n) => [key(n), n.trim()])).values()];

type Planned = {
  name: string;
  family: string;
  /** The job as the catalog has it: one row for each level it is open at. */
  positions: Job[];
  opens: string[];
  people: { personId: string; level?: string }[];
};

type Plan = { families: JobFamily[]; newFamilies: string[]; ladder: JobLevel[]; newLevels: string[]; jobs: Planned[] };

class Impossible extends Error {}

const planOf = async (args: JobsArgs): Promise<Plan> => {
  const jobs = args.jobs ?? [];
  const usesLevels = jobs.some((job) => job.levels?.length || job.people?.some((p) => p.level));
  const [families, ladder] = await Promise.all([
    jobFamilyService.getJobFamilies(),
    usesLevels ? jobLevelsService.getLadder().then((l) => l.levels) : Promise.resolve([]),
  ]);

  const wanted = distinct([...(args.families ?? []), ...jobs.map((job) => job.family)]);
  for (const name of wanted) {
    if (families.some((f) => f.archived && same(f.name, name))) {
      throw new Impossible(`The job family "${name}" is archived: it has to be unarchived in the job catalog first.`);
    }
  }

  const levels = distinct(jobs.flatMap((job) => job.levels ?? []));
  const unknown = levels.filter((name) => !ladder.some((level) => same(level.name, name)));
  // Where a new level stands among others is the company's to say, so only an empty ladder is filled from here.
  if (unknown.length > 0 && ladder.length > 0) {
    throw new Impossible(
      `Not levels of this company: ${unknown.join(", ")}. Its levels, lowest first: ${ladder.map((l) => l.name).join(", ")}. A new level is added in the job catalog, where its place is chosen.`,
    );
  }

  const planned = jobs.map((job): Planned => {
    const family = families.find((f) => same(f.name, job.family));
    const all = (family?.jobs ?? []).filter((position) => same(position.name, job.name));
    const positions = all.filter((position) => !position.archived);
    if (all.length > 0 && positions.length === 0) {
      throw new Impossible(`The job "${job.name}" is archived: it has to be unarchived in the job catalog first.`);
    }
    const opens = distinct(job.levels ?? []).filter((name) => !positions.some((p) => p.level && same(p.level.name, name)));
    const plan = { name: all[0]?.name ?? job.name.trim(), family: family?.name ?? job.family.trim(), positions, opens, people: job.people ?? [] };
    for (const { level } of plan.people) {
      const open = level
        ? [...opens, ...positions.flatMap((p) => (p.level ? [p.level.name] : []))].some((name) => same(name, level))
        : opens.length === 0 && (positions.length === 0 || positions.some((p) => !p.level));
      if (!open) {
        throw new Impossible(
          level ? `"${plan.name}" is not open at the level "${level}": add it to the job's levels.` : `Say at which level each person gets "${plan.name}".`,
        );
      }
    }
    return plan;
  });
  if (new Set(planned.map((job) => `${key(job.family)}\n${key(job.name)}`)).size < planned.length) {
    throw new Impossible("The same job is named twice.");
  }
  const people = planned.flatMap((job) => job.people.map((p) => p.personId));
  if (new Set(people).size < people.length) throw new Impossible("One person cannot be given two jobs.");

  return {
    families,
    newFamilies: wanted.filter((name) => !families.some((f) => same(f.name, name))),
    ladder,
    newLevels: unknown,
    jobs: planned,
  };
};

/** Asked before anything is written, so a card is not half-applied for a right its reader never had. */
const missingRight = async (plan: Plan): Promise<string | null> => {
  const access = await hrisApiUsersService.getOwnAccess();
  const may = (resource: ResourceCode) => canAccess({ access, resource, action: "EDIT" });
  if (plan.newFamilies.length > 0 && !may("JOBS.FAMILY")) return "You may not add job families.";
  if (plan.newLevels.length > 0 && !may("JOBS.LEVEL")) return "You may not add job levels.";
  if (plan.jobs.length > 0 && !may("JOBS.TITLE")) return "You may not change jobs or give them to people.";
  return null;
};

const titleOf = (name: string, level?: string | null) => positionName({ name, level: level ? { name: level } : null });

const isNew = (job: Planned) => job.positions.length === 0;

const refusedCard = (blocked: string): ProposalPreview => ({ title: "", changes: [], fingerprint: "", blocked });

const personOf = async (personId: string) => {
  const user = await hrisApiUsersService.getUser(personId).catch(() => null);
  return { user, name: (user && (displayName(user) || user.email)) || personId };
};

const preview = async (args: JobsArgs): Promise<ProposalPreview> => {
  const plan = await planOf(args);
  const refusal = await missingRight(plan);
  if (refusal) return refusedCard(refusal);

  const changes: ProposalChange[] = plan.newFamilies.map((name) => ({ name, from: "", to: phrase("value.newJobFamily") }));
  if (plan.newLevels.length > 0) changes.push({ name: phrase("row.jobLevels"), from: "", to: plan.newLevels.join(", ") });

  const touched = plan.jobs.filter((job) => isNew(job) || job.opens.length > 0);
  for (const job of touched) {
    changes.push({
      name: job.name,
      from: "",
      to: phrase("value.job", {
        isNew: isNew(job) ? "yes" : "no",
        family: job.family,
        hasLevels: job.opens.length > 0 ? "yes" : "no",
        levels: job.opens.join(", "),
      }),
    });
  }

  const warnings: Words[] = [];
  const state: string[] = [];
  let given = 0;
  let onlyPerson = "";
  for (const job of plan.jobs) {
    const people = await Promise.all(job.people.map(async (p) => ({ ...p, ...(await personOf(p.personId)) })));
    for (const { personId, level, user, name } of people) {
      state.push(`${personId}:${user?.jobId ?? ""}:${user?.status ?? ""}`);
      const held = job.positions.find((p) => p.id === user?.jobId);
      const skip = !user ? "USER_NOT_FOUND" : held && key(held.level?.name ?? "") === key(level ?? "") ? "DUPLICATE" : null;
      if (skip) {
        warnings.push(phrase("warning.skipped", { name, reason: skip }));
        continue;
      }
      given += 1;
      onlyPerson = name;
      changes.push({
        name,
        from: user?.jobName ? titleOf(user.jobName, user.level?.name) : "",
        to: titleOf(job.name, level),
        person: { avatarUrl: user?.avatarUrl ?? null },
      });
    }
  }

  const what = touched.length > 0 ? "jobs" : given > 0 ? "people" : plan.newFamilies.length > 0 ? "families" : "none";
  if (what === "none") return refusedCard("The job catalog already has all of this, and nobody picked would get another job.");
  return {
    title: phrase("title.jobs", {
      what,
      count: what === "jobs" ? touched.length : what === "people" ? given : plan.newFamilies.length,
      name: what === "jobs" ? touched[0].name : what === "people" ? onlyPerson : plan.newFamilies[0],
      people: given,
    }),
    changes,
    ...(args.effectiveFrom && given > 0 ? { from: phrase("value.date", { date: { date: args.effectiveFrom } }) } : {}),
    warnings,
    fingerprint: JSON.stringify({
      newFamilies: plan.newFamilies,
      ladder: plan.ladder.map((level) => level.id),
      jobs: plan.jobs.map((job) => job.positions.map((p) => `${p.id}:${p.level?.id ?? ""}`).sort()),
      people: state.sort(),
    }),
  };
};

const codeOf = (error: unknown) => (error instanceof ApiError && error.code ? error.code : errorCodes.common.UNSPECIFIED_BUSINESS_ERROR);

const apply = async (args: JobsArgs): Promise<{ refused: ProposalRefusal[] } | null> => {
  const plan = await planOf(args);
  const refused = new Map<string, string[]>();
  let done = 0;
  let firstError: unknown = null;
  const refuse = (code: string, name: string) => refused.set(code, [...(refused.get(code) ?? []), name]);
  /** One refusal leaves its own job or person out, and the rest go on. */
  const step = async <T>(name: string, run: () => Promise<T>): Promise<T | null> => {
    try {
      const result = await run();
      done += 1;
      return result;
    } catch (error) {
      firstError ??= error;
      refuse(codeOf(error), name);
      return null;
    }
  };

  const familyIds = new Map(plan.families.map((family) => [key(family.name), family.id]));
  for (const name of plan.newFamilies) {
    const created = await step(name, () => jobFamilyService.createJobFamily({ name }));
    if (created) familyIds.set(key(name), created.id);
  }

  let ladder = plan.ladder;
  if (plan.newLevels.length > 0) {
    const saved = await step(plan.newLevels.join(", "), () =>
      jobLevelsService.saveLadder({ levels: plan.newLevels.map((name) => ({ name })), removed: [] }),
    );
    ladder = saved?.levels ?? [];
  }
  const levelId = (name: string) => ladder.find((level) => same(level.name, name))?.id;

  for (const job of plan.jobs) {
    const familyId = familyIds.get(key(job.family));
    if (!familyId) continue;
    const positions = new Map(job.positions.map((p) => [key(p.level?.name ?? ""), p.id]));
    let jobId: string | undefined = job.positions[0]?.id;
    if (!jobId) {
      const created = await step(job.name, () => jobRolesService.createRole({ familyId, name: job.name }));
      if (!created) continue;
      jobId = created.id;
      created.positions.forEach((p) => positions.set(key(p.levelName ?? ""), p.id));
    }
    for (const name of job.opens) {
      const at = levelId(name);
      if (!at) continue;
      const from: string = jobId;
      const opened = await step(titleOf(job.name, name), () => jobRolesService.openLevel(from, at));
      if (!opened) continue;
      jobId = opened.id;
      positions.clear();
      opened.positions.filter((p) => !p.archived).forEach((p) => positions.set(key(p.levelName ?? ""), p.id));
    }

    const byLevel = new Map<string, string[]>();
    for (const { personId, level } of job.people) byLevel.set(key(level ?? ""), [...(byLevel.get(key(level ?? "")) ?? []), personId]);
    for (const [level, userIds] of byLevel) {
      const positionId = positions.get(level);
      if (!positionId) continue;
      try {
        const result = await hrisApiAssignmentsService.apply("/jobs", positionId, {
          targetType: "USER",
          targetPayload: { userIds },
          effectiveFrom: args.effectiveFrom ?? null,
        });
        done += result.created.length;
        for (const user of result.skipped.filter((u) => u.reason !== "DUPLICATE")) {
          refuse(user.reason === "OUT_OF_SCOPE" ? errorCodes.common.ACCESS_DENIED : errorCodes.common.UNSPECIFIED_BUSINESS_ERROR, displayName(user) || user.email);
        }
        for (const user of result.failed) refuse(errorCodes.common.UNSPECIFIED_BUSINESS_ERROR, user.email);
      } catch (error) {
        firstError ??= error;
        for (const id of userIds) refuse(codeOf(error), (await personOf(id)).name);
      }
    }
  }

  if (refused.size === 0) return null;
  // Nothing was made: that is the whole proposal refused, not a proposal applied.
  if (done === 0 && firstError) throw firstError;
  return { refused: [...refused].map(([code, names]) => ({ code, names })) };
};

/** Job families, jobs with their levels, and the people given them, through the job catalog's own endpoints. */
export const jobsKind: ProposalKind<JobsArgs> = {
  operation: "propose_jobs",
  preview: (args) =>
    preview(args).catch((error: unknown) => {
      if (error instanceof Impossible) return refusedCard(error.message);
      throw error;
    }),
  apply,
};

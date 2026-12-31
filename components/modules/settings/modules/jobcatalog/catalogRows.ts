import type { ArchivedStamp } from "@/models/archive";
import type { Job, JobFamily, JobLevel } from "@/models/job";

export const JOB_CATALOG_HREF = "/settings/general/job-catalog";

/** One row of the matrix: the positions of one name in a family. */
export type RoleRow = {
  /** The first position's: any of them leads to the role. */
  id: string;
  name: string;
  people: number;
  /** How many people are on each level the role is open at. */
  byLevel: ReadonlyMap<string, number>;
};

export type FamilyRows = { family: JobFamily; roles: RoleRow[]; people: number };

/** The positions of each role of a family. */
const positionsByRole = (family: JobFamily): Job[][] => {
  const byName = new Map<string, Job[]>();
  for (const job of family.jobs) {
    const key = job.name.toLowerCase();
    byName.set(key, [...(byName.get(key) ?? []), job]);
  }
  return [...byName.values()];
};

type Returning = {
  /** A family, and the positions that come back with it. */
  families: ReadonlyMap<string, { restoreJobIds: string[] } | undefined>;
  /** A role, by any of its positions: it comes back at all of its levels. */
  roles: { has: (id: string) => boolean };
};

/** The catalog as if these were already back from the archive. */
export const withBack = (families: JobFamily[], back: Returning): JobFamily[] =>
  families.map((family) => {
    const returned = new Set(back.families.get(family.id)?.restoreJobIds);
    for (const jobs of positionsByRole(family)) {
      if (jobs.some((job) => back.roles.has(job.id))) for (const job of jobs) returned.add(job.id);
    }
    return {
      ...family,
      archived: family.archived && !back.families.has(family.id),
      jobs: family.jobs.map((job) => (returned.has(job.id) ? { ...job, archived: false } : job)),
    };
  });

/** The live families and their live roles. */
export const familyRows = (families: JobFamily[], query = ""): FamilyRows[] => {
  const words = query.trim().toLowerCase();
  return families.flatMap((family) => {
    if (family.archived) return [];
    const roles = positionsByRole(family).flatMap((jobs): RoleRow[] => {
      const shown = jobs.filter((job) => !job.archived);
      if (shown.length === 0) return [];
      if (words && !shown[0].name.toLowerCase().includes(words)) return [];
      return [{
        id: shown[0].id,
        name: shown[0].name,
        people: shown.reduce((sum, job) => sum + job.assignedUsersCount, 0),
        byLevel: new Map(shown.flatMap((job) => (job.level ? [[job.level.id, job.assignedUsersCount] as const] : []))),
      }];
    });
    if (roles.length === 0 && words !== "") return [];
    return [{ family, roles, people: roles.reduce((sum, role) => sum + role.people, 0) }];
  });
};

/** `role`: archived on its own in a live family; absent for a family archived whole, which its roles come back with. */
export type ArchivedInCatalog = ArchivedStamp & { family: JobFamily; roles: number; role?: { id: string; name: string } };

export const archivedInCatalog = (families: JobFamily[]): ArchivedInCatalog[] =>
  families.flatMap((family): ArchivedInCatalog[] => {
    const all = positionsByRole(family);
    if (family.archived) {
      return [{ family, roles: all.length, archivedAt: family.archivedAt, archivedByName: family.archivedByName }];
    }
    return all
      .filter((jobs) => jobs.every((job) => job.archived))
      .map((jobs) => {
        // Its positions may have gone one by one; the role was archived with the last.
        const last = jobs.reduce((a, b) => ((b.archivedAt ?? "") > (a.archivedAt ?? "") ? b : a));
        return {
          family,
          roles: 1,
          role: { id: jobs[0].id, name: jobs[0].name },
          archivedAt: last.archivedAt,
          archivedByName: last.archivedByName,
        };
      });
  });

/** The levels its positions name, for a reader who may not open the ladder itself. */
export const levelsInUse = (families: JobFamily[]): JobLevel[] => {
  const levels = new Map<string, JobLevel>();
  for (const family of families) for (const job of family.jobs) if (job.level) levels.set(job.level.id, job.level);
  return [...levels.values()].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
};

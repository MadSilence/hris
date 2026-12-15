/** A job read for the re-hire window: the person picks a title, then its level. */
export type JobVariant = {
  id: string;
  name: string;
  familyId: string | null;
  familyName: string | null;
  level: { id: string; name: string; sortOrder?: number } | null;
  archived: boolean;
};

export type JobTitle = {
  /** Family and name: one title, whatever its levels. */
  key: string;
  name: string;
  familyName: string | null;
  variants: JobVariant[];
};

export const titleKey = (job: Pick<JobVariant, "familyId" | "name">) => `${job.familyId ?? ""}|${job.name}`;

/**
 * A person points at one job, and a job is a title at a level — so the window offers the titles, and the levels of
 * the chosen title. An archived job is left out unless the person held it.
 */
export function groupJobTitles(jobs: JobVariant[], heldJobId: string | null): JobTitle[] {
  const titles = new Map<string, JobTitle>();
  for (const job of jobs) {
    if (job.archived && job.id !== heldJobId) continue;
    const key = titleKey(job);
    const title = titles.get(key) ?? { key, name: job.name, familyName: job.familyName, variants: [] };
    title.variants.push(job);
    titles.set(key, title);
  }
  for (const title of titles.values()) {
    title.variants.sort((a, b) => (a.level?.sortOrder ?? -1) - (b.level?.sortOrder ?? -1));
  }
  return [...titles.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * The job a new title lands on: the one at the level already chosen if the title has it, else the unlevelled one,
 * else its first level — a title has no job without a level to stand on.
 */
export function variantFor(title: JobTitle, levelId: string | null): JobVariant {
  return (
    title.variants.find((v) => (v.level?.id ?? null) === levelId)
    ?? title.variants.find((v) => v.level === null)
    ?? title.variants[0]
  );
}

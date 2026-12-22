/** A position the way every picker writes it: "Backend Engineer, Mid". */
export const positionName = (job: { name: string; level?: { name: string } | null }): string =>
  job.level ? `${job.name}, ${job.level.name}` : job.name;

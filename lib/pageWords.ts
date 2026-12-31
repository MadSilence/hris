/** Pages a reader also finds by other words ("holidays" finds Public holidays): each names its words in the catalogue. */
export const PAGE_WORDS = {
  "/dashboard": "home",
  "/organization/people": "people",
  "/calendar": "calendar",
  "/settings/time/public-holidays": "publicHolidays",
  "/settings/time/leave-type": "leave",
  "/settings/people/roles": "roles",
  "/settings/people/attributes": "fields",
  "/settings/general/offices": "offices",
  "/settings/general/job-catalog": "jobCatalog",
  "/settings/admin/logs": "logs",
  "/processes": "processes",
} as const;

export type PageWordsKey = (typeof PAGE_WORDS)[keyof typeof PAGE_WORDS];

/** The other words of a page, from their line in the catalogue. */
export const splitWords = (line: string): string[] => line.split(",").map((word) => word.trim()).filter(Boolean);

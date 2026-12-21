export type PreviewPublicHolidayTemplateRequest = {
  year: number;
  /** ISO 3166-2 subdivision. Omit for the national days only. */
  regionCode?: string | null;
};

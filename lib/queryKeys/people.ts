/** Every read of the People search is keyed under it, so one invalidation refreshes the list and its counts. */
export const PEOPLE_SEARCH_QK = "PEOPLE_SEARCH";

export const PERSON_ABSENCE_SUMMARY_QUERY_KEY = "PERSON_ABSENCE_SUMMARY";
export const personAbsenceSummaryQueryKey = (userId: string) => [PERSON_ABSENCE_SUMMARY_QUERY_KEY, userId] as const;

/** Every key starts with `FORMS`, so one invalidation refreshes the whole area. */
export const formsQueryKeys = {
  root: ["FORMS"] as const,
  list: ["FORMS", "LIST"] as const,
  archived: ["FORMS", "ARCHIVED"] as const,
  one: (id: string) => ["FORMS", "ONE", id] as const,
  profileFields: ["FORMS", "PROFILE_FIELDS"] as const,
  sendings: ["FORMS", "SENDINGS"] as const,
  sending: (id: string) => ["FORMS", "SENDING", id] as const,
  summary: (id: string) => ["FORMS", "SENDING", id, "SUMMARY"] as const,
  people: (id: string) => ["FORMS", "SENDING", id, "PEOPLE"] as const,
  personAnswers: (id: string, recipientId: string) => ["FORMS", "SENDING", id, "PERSON", recipientId] as const,
  questionAnswers: (id: string, questionId: string) => ["FORMS", "SENDING", id, "QUESTION", questionId] as const,
  fill: (recipientId: string) => ["FORMS", "FILL", recipientId] as const,
  person: (userId: string) => ["FORMS", "PERSON", userId] as const,
  profileAnswers: (recipientId: string) => ["FORMS", "PROFILE_ANSWERS", recipientId] as const,
};

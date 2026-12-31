/** A person's profile open on one of its tabs. */
export const profileTab = (id: string, tab: "salary" | "attendance") => `/organization/people/${id}/${tab}`;

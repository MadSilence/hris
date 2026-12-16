/** The ask, in a profile's address, that opens End employment on arrival. */
export const END_EMPLOYMENT = "end-employment";

/** The person's profile with End employment open: an offboarding needs a recorded termination first. */
export const endEmploymentHref = (userId: string): string => `/organization/people/${userId}/personal?action=${END_EMPLOYMENT}`;

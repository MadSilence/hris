/** The page of one sending. */
export const sendingHref = (id: string): string => `/documents/sendings/${encodeURIComponent(id)}`;

/** The address parameter that opens who was left out; the inbox and Home link with it too. */
export const LEFT_OUT_PARAM = "left-out";

export const leftOutHref = (id: string): string => `${sendingHref(id)}?${LEFT_OUT_PARAM}=1`;

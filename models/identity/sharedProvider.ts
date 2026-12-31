/** Google and Microsoft: our own applications, one for every company. */
export type SharedProvider = "GOOGLE" | "MICROSOFT";

/** Brand names, the same in every language. */
export const SHARED_PROVIDER_NAME: Record<SharedProvider, string> = { GOOGLE: "Google", MICROSOFT: "Microsoft" };

export const isSharedProvider = (value: string | null | undefined): value is SharedProvider =>
  value === "GOOGLE" || value === "MICROSOFT";

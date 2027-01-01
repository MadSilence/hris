import { SHARED_PROVIDER_NAME, type SharedProvider } from "./sharedProvider";

/** What a company's own connection signs in through; `OTHER` is one we do not know by name. */
export type CompanyProvider = "OKTA" | "ENTRA" | "OTHER" | "GOOGLE_WORKSPACE" | "MICROSOFT_365";

type KnownProvider = {
  /** On its own line. */
  full: string;
  /** Inside a sentence and on the login page's button. */
  short: string;
  /** The file of its mark under `/brand/providers`. */
  logo: "okta" | "google" | "microsoft";
  /** Set when the connection goes through our own application, the one behind the personal button. */
  shared: SharedProvider | null;
};

/** The one description of each provider: a new one does not compile until it is here. Brand names stay as they are. */
export const COMPANY_PROVIDERS = {
  OKTA: { full: "Okta", short: "Okta", logo: "okta", shared: null },
  ENTRA: { full: "Microsoft Entra ID", short: "Microsoft", logo: "microsoft", shared: null },
  GOOGLE_WORKSPACE: { full: "Google Workspace", short: SHARED_PROVIDER_NAME.GOOGLE, logo: "google", shared: "GOOGLE" },
  MICROSOFT_365: { full: "Microsoft 365", short: SHARED_PROVIDER_NAME.MICROSOFT, logo: "microsoft", shared: "MICROSOFT" },
  OTHER: null,
} as const satisfies Record<CompanyProvider, KnownProvider | null>;

/** Null for no provider and for one not known by name. */
export const knownProvider = (provider: string | null | undefined): KnownProvider | null =>
  COMPANY_PROVIDERS[provider as CompanyProvider] ?? null;

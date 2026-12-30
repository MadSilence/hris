/**
 * The public profile — what colleagues see about a person — as `GET /users/{id}/public-profile` answers it. A part the
 * reader may not see is absent, not empty.
 */

/** The five levels, as LinkedIn names them without the word "proficiency", lowest first. */
export const LANGUAGE_LEVELS = [
  "ELEMENTARY",
  "LIMITED_WORKING",
  "PROFESSIONAL_WORKING",
  "FULL_PROFESSIONAL",
  "NATIVE_OR_BILINGUAL",
] as const;
export type LanguageLevel = (typeof LANGUAGE_LEVELS)[number];

export const isLanguageLevel = (value: unknown): value is LanguageLevel =>
  typeof value === "string" && (LANGUAGE_LEVELS as readonly string[]).includes(value);

/** The parts a reader may change, as the server lists them in `editable`. */
export type PublicProfilePart =
  | "about"
  | "pronouns"
  | "basedIn"
  | "linkedin"
  | "links"
  | "skills"
  | "languages"
  | "showBirthday"
  | "nameRecording";

export type PublicProfileRef = { id: string; name: string };

/** A city of the catalogue (`cityId`), a place typed elsewhere by hand (no `cityId`), or no fixed place. */
export type BasedIn = {
  nomad: boolean;
  cityId?: string | null;
  city?: string | null;
  country?: string | null;
  countryCode?: string | null;
};

/** `HH:mm` on the person's own clock. */
export type WorkingHours = { from: string; to: string };

export type Teammate = { id: string; displayName: string; jobTitle?: string | null; avatarUrl?: string | null };

/** One of the person's teams: `peopleCount` counts the person too; `people` leaves them out. */
export type Teammates = { teamId: string; teamName: string; peopleCount: number; people: Teammate[] };

/** The language is its English name, as the Language field stores it; the reader's words come from the catalogue. */
export type SpokenLanguage = { language: string; level?: string | null };

/** `year` only when the person switched it on for colleagues. */
export type Birthday = { month: number; day: number; year?: number | null };

export type NameRecording = { contentType: string; durationMs: number };

export type PublicProfile = {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  preferredName?: string | null;
  displayName?: string | null;
  avatarUrl?: string | null;
  inactive?: boolean | null;
  pronouns?: string | null;
  jobTitle?: string | null;
  teams?: PublicProfileRef[] | null;
  workEmail?: string | null;
  phone?: string | null;
  linkedin?: string | null;
  links?: string[] | null;
  about?: string | null;
  basedIn?: BasedIn | null;
  timeZone?: string | null;
  /** The person's clock against the reader's right now; negative is behind. */
  minutesAheadOfReader?: number | null;
  workingHours?: WorkingHours | null;
  worksWith?: Teammates[] | null;
  skills?: PublicProfileRef[] | null;
  languages?: SpokenLanguage[] | null;
  birthday?: Birthday | null;
  /** The person's own switch; only on their own page. */
  showBirthday?: boolean | null;
  hireDate?: string | null;
  terminationDate?: string | null;
  nameRecording?: NameRecording | null;
  editable?: PublicProfilePart[] | null;
  canAddSkills: boolean;
};

export type BasedInKind = "CITY" | "NOMAD" | "NONE";

/**
 * The edit, partial: a part left out is left alone; `""` or `[]` clears it. `skills` and `languages` replace the
 * whole list; a new skill goes by name and joins the company's list.
 */
export type PublicProfileUpdate = {
  about?: string;
  pronouns?: string;
  basedIn?: { kind: BasedInKind; cityId?: string | null };
  linkedin?: string;
  links?: string[];
  skills?: { ids: string[]; newNames: string[] };
  languages?: SpokenLanguage[];
  showBirthday?: boolean;
};

/** A skill of the company's list; `people` is absent for a reader who may not count. */
export type SkillSuggestion = { id: string; name: string; people?: number | null };

export type City = { id: string; name: string; country: string; countryCode: string; timeZone: string };

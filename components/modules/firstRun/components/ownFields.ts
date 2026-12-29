import type { WelcomeDTO } from "@/api/modules/firstRun/dto";
import type { Attribute } from "@/models/attribute/Attribute";

/** The welcome's fields are keyed `attr:<attribute id>`, the profile's own attribute ids without it. */
export const ATTR_PREFIX = "attr:";

/** No answer yet: nothing stored, an empty string, or an empty list. */
export const isBlankValue = (value: unknown): boolean =>
  value === null || value === undefined || value === "" || (Array.isArray(value) && value.length === 0);

/**
 * The person's own fields they may edit about themselves (the backend's `WelcomeService` decides which), as the
 * attributes the profile renders them from — in My profile's order, the groups' and then each group's own. The
 * catalogue comes from `/groups`, which every employee may read, so a field looks and validates as it does there.
 */
export const ownEditableAttributes = (
  welcome: Pick<WelcomeDTO, "fields"> | undefined,
  groups: { attributes: Attribute[] }[] | undefined,
): Attribute[] => {
  const wanted = new Set(
    (welcome?.fields ?? [])
      .map((f) => f.id)
      .filter((id) => Boolean(id) && id.startsWith(ATTR_PREFIX))
      .map((id) => id.slice(ATTR_PREFIX.length)),
  );
  if (!wanted.size) return [];
  return (groups ?? []).flatMap((group) => group.attributes).filter((attribute) => wanted.has(attribute.id));
};


/**
 * The system fields a person states about themselves: what they go by, their pronouns, their birthday. The welcome
 * asks them when the server lists them.
 */
export const SELF_DESCRIBED_FIELDS = ["sys:preferred_name", "sys:pronouns", "sys:date_of_birth"] as const;
export type SelfDescribedField = (typeof SELF_DESCRIBED_FIELDS)[number];

/** What the profile's save calls each of them. */
export const SELF_DESCRIBED_KEYS = {
  "sys:preferred_name": "preferredName",
  "sys:pronouns": "pronouns",
  "sys:date_of_birth": "dateOfBirth",
} as const satisfies Record<SelfDescribedField, string>;

/** The self-described fields the welcome lists for this person, in a fixed order: the name, the pronouns, the birthday. */
export const ownSelfDescribedFields = (welcome: Pick<WelcomeDTO, "fields"> | undefined): SelfDescribedField[] => {
  const listed = new Set((welcome?.fields ?? []).map((f) => f.id));
  return SELF_DESCRIBED_FIELDS.filter((id) => listed.has(id));
};

/**
 * The profile save for the self-described fields that moved, as `PATCH /users/{id}` takes them: an empty string clears
 * the preferred name or the pronouns; a birthday is only ever set here, never cleared — the date field cannot say
 * "clear". Empty when nothing moved, so the caller can skip the request.
 */
export const selfDescribedPatch = (
  fields: SelfDescribedField[],
  values: Record<string, unknown>,
  stored: Record<string, unknown>,
): { preferredName?: string; pronouns?: string; dateOfBirth?: string } => {
  const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const patch: { preferredName?: string; pronouns?: string; dateOfBirth?: string } = {};
  for (const id of fields) {
    if (text(values[id]) === text(stored[id])) continue;
    if (id === "sys:preferred_name") patch.preferredName = text(values[id]);
    else if (id === "sys:pronouns") patch.pronouns = text(values[id]);
    else if (text(values[id])) patch.dateOfBirth = text(values[id]);
  }
  return patch;
};

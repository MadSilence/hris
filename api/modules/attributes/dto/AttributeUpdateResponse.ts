/**
 * PATCH /attributes/{id} — the id plus the version the update left the attribute at: the form saves the option set
 * next, guarded on the same version, so it needs the new number.
 */
export type AttributeUpdateResponse = {
  id: string;
  version?: number;
};

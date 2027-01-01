const PREFIX = "attr:";

/** The key a company's own field goes by wherever system fields (`sys:…`) stand beside it. */
export const attributeKey = (attributeId: string): string => `${PREFIX}${attributeId}`;

/** The attribute's id in such a key; null for a key of another kind. */
export const attributeIdOf = (key: string | null | undefined): string | null =>
  key?.startsWith(PREFIX) ? key.slice(PREFIX.length) : null;

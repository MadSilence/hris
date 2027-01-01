/** A typed request as the plain record the base client sends. */
export const requestBody = <T extends object>(value: T): Record<string, unknown> => value as unknown as Record<string, unknown>;

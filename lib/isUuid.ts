const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Whether a text is a record's id: any UUID, whatever its version. */
export const isUuid = (text: string): boolean => UUID.test(text);

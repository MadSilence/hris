/** What a server action and the proxy let through: the server's own multipart ceiling, so the refusal is its own, per kind of file. */
export const UPLOAD_CEILING_MB = 26;

/** The most any one file takes. The megabyte above it is the form around the file. */
export const MAX_FILE_MB = 25;

export const megabytes = (count: number): number => count * 1024 * 1024;

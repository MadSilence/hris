/** The server's answer to a session that ended: the action sends the page to the login instead of answering. */
export const isSentToLogin = (error: unknown): boolean =>
  typeof (error as { digest?: unknown } | null)?.digest === "string" &&
  (error as { digest: string }).digest.startsWith("NEXT_REDIRECT");

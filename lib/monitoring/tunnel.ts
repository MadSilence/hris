/**
 * Passes the browser's Sentry envelopes on. Not an open relay: only an envelope whose header names **our** DSN, only
 * to that DSN's ingest host, under a size cap.
 */
export const MAX_ENVELOPE_BYTES = 256 * 1024;

type Dsn = { host: string; projectId: string; publicKey: string; protocol: string };

const parseDsn = (dsn: string): Dsn | null => {
  try {
    const url = new URL(dsn);
    const projectId = url.pathname.replace(/^\/+/, "").split("/").pop() ?? "";
    if (!url.username || !projectId) return null;
    return { host: url.host, projectId, publicKey: url.username, protocol: url.protocol };
  } catch {
    return null;
  }
};

/** Sends the envelope on and answers with the status for the browser: 200, or why not. */
export const forwardEnvelope = async (
  envelope: string,
  ourDsn: string,
  send: typeof fetch = fetch,
): Promise<number> => {
  const ours = parseDsn(ourDsn);
  if (!ours) return 404; // monitoring is off here
  if (envelope.length === 0 || envelope.length > MAX_ENVELOPE_BYTES) return 413;

  let header: { dsn?: unknown };
  try {
    header = JSON.parse(envelope.slice(0, envelope.indexOf("\n") === -1 ? undefined : envelope.indexOf("\n")));
  } catch {
    return 400;
  }
  const theirs = typeof header.dsn === "string" ? parseDsn(header.dsn) : null;
  if (!theirs || theirs.host !== ours.host || theirs.projectId !== ours.projectId || theirs.publicKey !== ours.publicKey) {
    return 400;
  }

  try {
    const answer = await send(`${ours.protocol}//${ours.host}/api/${ours.projectId}/envelope/`, {
      method: "POST",
      headers: { "Content-Type": "application/x-sentry-envelope" },
      body: envelope,
    });
    return answer.ok ? 200 : 502;
  } catch {
    // Sentry unreachable: the browser has nothing to do about it, and nothing it should retry against us.
    return 502;
  }
};

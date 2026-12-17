/** A recording's length as a clock reads it, "0:02". A running count goes down to the second it is in. */
export function recordingLength(ms: number, running = false): string {
  const total = Math.max(0, running ? Math.floor(ms / 1000) : Math.round(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

/** Where the saved recording is heard; `version` changes with every load, so a new one is never the cached old one. */
export const recordingSrc = (userId: string, version: number | string): string =>
  `/api/users/${userId}/name-recording?v=${encodeURIComponent(String(version))}`;

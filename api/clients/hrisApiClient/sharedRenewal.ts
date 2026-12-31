import type { SessionTokens } from "@/api/modules/auth/services/sessionTokens";
import { UnauthorizedError } from "@/components/clients/exceptions";

/** The backend's word for a refresh token somebody else traded a moment ago: the session lives, the caller tries again. */
export const REFRESH_RACE = "REFRESH_RACE";

/** Long enough for a call that left the browser with the old token before the new one arrived. */
const KEPT_MS = 5_000;

/** On `globalThis`: route handlers and server actions are bundled apart, and a module's own map would exist twice. */
const KEY = Symbol.for("noddo.sessionRenewals");
const holder = globalThis as unknown as Record<symbol, Map<string, Promise<SessionTokens>> | undefined>;
const renewals = (holder[KEY] ??= new Map());

/**
 * One trade per refresh token at a time: the backend rotates it on every use, so everybody meeting the same token — the
 * browser's own renewal, a server action, a route handler — waits for one trade and gets the same pair.
 */
export const shareRenewal = (refreshToken: string, trade: () => Promise<SessionTokens>): Promise<SessionTokens> => {
  const underWay = renewals.get(refreshToken);
  if (underWay) return underWay;
  const renewal = trade();
  renewals.set(refreshToken, renewal);
  const forget = () => renewals.delete(refreshToken);
  const forgetLater = () => void setTimeout(forget, KEPT_MS);
  // A refusal is an answer and is kept as one; a server that failed to answer may be asked again at once.
  renewal.then(forgetLater, (error) => (error instanceof UnauthorizedError ? forgetLater() : forget()));
  return renewal;
};

import { APP_HOME, safeReturnPath } from "./hostRouting";

/**
 * The second step's own route: the code, or setting a factor up when the company requires one the person has not got.
 * `next` travels with it, already checked.
 */
export const secondStepPath = (mfa: "CHALLENGE" | "ENROL", returnTo: string | null): string => {
  const next = safeReturnPath(returnTo);
  const query = next !== APP_HOME ? `?next=${encodeURIComponent(next)}` : "";
  return `${mfa === "ENROL" ? "/login/set-up-two-step" : "/login/second-step"}${query}`;
};

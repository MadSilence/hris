import { AsyncLocalStorage } from "node:async_hooks";

/**
 * A Bearer token for the length of one call chain, instead of the session cookie — how a door that is not the browser
 * (the MCP endpoint, later the assistant's loop or Slack) calls the ordinary services as its person
 * (INTEGRATION_FOUNDATION_PLAN.md 6.1). The services never know: `hrisApiClient` reads the token here first.
 *
 * A scoped token is never renewed through the cookies: it belongs to its client, which refreshes it itself.
 */
const scope = new AsyncLocalStorage<string>();

export const withBearer = <T>(token: string, run: () => Promise<T>): Promise<T> => scope.run(token, run);

export const scopedBearer = (): string | undefined => scope.getStore();

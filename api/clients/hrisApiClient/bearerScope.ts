import { AsyncLocalStorage } from "node:async_hooks";

/**
 * A Bearer token for one call chain, used instead of the session cookie — how a door that is not the browser (the MCP
 * endpoint) calls the ordinary services as its person. `hrisApiClient` reads the token here first.
 *
 * A scoped token is never renewed through the cookies: its client refreshes it itself.
 */
const scope = new AsyncLocalStorage<string>();

export const withBearer = <T>(token: string, run: () => Promise<T>): Promise<T> => scope.run(token, run);

export const scopedBearer = (): string | undefined => scope.getStore();

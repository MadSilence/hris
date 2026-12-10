import { AsyncLocalStorage } from "node:async_hooks";

/**
 * Whether health data may reach the reader of a call chain. A model is told nobody's sick leave unless the company
 * turned that on; the default, with no scope at all (an outside client's door), withholds it.
 */
const scope = new AsyncLocalStorage<{ health: boolean }>();

export const withHealthData = <T>(allowed: boolean, run: () => Promise<T>): Promise<T> => scope.run({ health: allowed }, run);

export const healthDataAllowed = (): boolean => scope.getStore()?.health === true;

/** Said in place of a health-related leave's name: the absence stays visible, its kind does not. */
export const WITHHELD = "withheldHealthData" as const;

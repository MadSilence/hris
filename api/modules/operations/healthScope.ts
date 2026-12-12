import { AsyncLocalStorage } from "node:async_hooks";

/**
 * Whether health data may reach the reader of a call chain. A model is told nobody's sick leave unless the company
 * turned that on; the default, with no scope at all (an outside client's door), withholds it.
 */
const scope = new AsyncLocalStorage<{ health: boolean; reader: string | null }>();

/** `reader` is the person the call chain answers, where the door knows them. */
export const withHealthData = <T>(allowed: boolean, run: () => Promise<T>, reader: string | null = null): Promise<T> =>
  scope.run({ health: allowed, reader }, run);

export const healthDataAllowed = (): boolean => scope.getStore()?.health === true;

/** Whether `personId` is the reader themselves; unknown readers are nobody. */
export const isReader = (personId: string): boolean => {
  const reader = scope.getStore()?.reader;
  return Boolean(reader) && reader === personId;
};

/** Said in place of a health-related leave's name: the absence stays visible, its kind does not. */
export const WITHHELD = "withheldHealthData" as const;

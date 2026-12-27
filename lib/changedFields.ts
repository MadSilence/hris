/** A record picked in a search carries more than the one stored: two are the same when their ids are. */
const written = (value: unknown): string | undefined =>
  JSON.stringify(value, (key, one) => (key && typeof one?.id === "string" ? one.id : one));

const same = (a: unknown, b: unknown) => written({ value: a }) === written({ value: b });

const keysOf = <T extends object>(...all: T[]) => [...new Set(all.flatMap((one) => Object.keys(one)))] as (keyof T)[];

/** The fields that differ, each once whatever is inside it. */
export const changedFields = <T extends object>(before: T, now: T): (keyof T)[] =>
  keysOf(before, now).filter((key) => !same(before[key], now[key]));

/** `mine`, typed over `from`, put over what somebody else saved meanwhile: a field left alone takes their value. */
export const putOver = <T extends object>(theirs: T, from: T, mine: T): T => {
  const next = { ...theirs };
  for (const key of changedFields(from, mine)) {
    if (key in mine) next[key] = mine[key];
    else delete next[key];
  }
  return next;
};

/**
 * The same for a list of things with keys: what was added, dropped or moved here stays so, what they added comes in,
 * and one they dropped goes. The order is mine if anything was moved here, and theirs otherwise.
 */
export const putListOver = <T extends object>(theirs: T[], from: T[], mine: T[], keyOf: (one: T) => string): T[] => {
  const byKey = (list: T[]) => new Map(list.map((one) => [keyOf(one), one]));
  const [now, was, here] = [byKey(theirs), byKey(from), byKey(mine)];
  const stood = [...was.keys()].filter((key) => here.has(key));
  const stands = [...here.keys()].filter((key) => was.has(key));
  const moved = stood.join() !== stands.join();
  const order = new Set(moved ? [...here.keys(), ...now.keys()] : [...now.keys(), ...here.keys()]);
  return [...order].flatMap((key) => {
    const [their, old, own] = [now.get(key), was.get(key), here.get(key)];
    if (!old) return own ?? their ?? [];
    return their && own ? putOver(their, old, own) : [];
  });
};

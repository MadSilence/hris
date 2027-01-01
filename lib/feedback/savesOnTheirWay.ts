/** The saves that have not arrived yet, by what they save. Outside any component: they outlive the page that sent them. */
const onTheirWay = new Map<string, Set<Promise<unknown>>>();

/** Notes a save until it settles, and hands it back. */
export const saveOnItsWay = <T>(key: string, save: Promise<T>): Promise<T> => {
  const saves = onTheirWay.get(key) ?? new Set<Promise<unknown>>();
  onTheirWay.set(key, saves);
  saves.add(save);
  const arrived = () => {
    saves.delete(save);
    if (saves.size === 0 && onTheirWay.get(key) === saves) onTheirWay.delete(key);
  };
  save.then(arrived, arrived);
  return save;
};

/** Resolves once nothing is on its way under the key, whether the saves went well or not. */
export const savesArrived = async (key: string): Promise<void> => {
  for (let saves = onTheirWay.get(key); saves; saves = onTheirWay.get(key)) await Promise.allSettled([...saves]);
};

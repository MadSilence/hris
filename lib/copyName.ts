/**
 * A duplicate's name as the dialog offers it: the copy's name, then the same with " 2", " 3" — the first that no
 * sibling already has, compared without case as the server compares names.
 */
export const freeCopyName = (copyName: string, taken: Iterable<string>): string => {
  const used = new Set(Array.from(taken, (name) => name.toLocaleLowerCase()));
  if (!used.has(copyName.toLocaleLowerCase())) return copyName;
  for (let n = 2; ; n++) {
    const candidate = `${copyName} ${n}`;
    if (!used.has(candidate.toLocaleLowerCase())) return candidate;
  }
};

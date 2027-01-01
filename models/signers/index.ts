/** Signers by the step they sign in, the steps in order: the people of one step sign at the same time. */
export const stepsOf = <T extends { order: number }>(signers: T[]): T[][] => {
  const byOrder = new Map<number, T[]>();
  for (const s of signers) byOrder.set(s.order, [...(byOrder.get(s.order) ?? []), s]);
  return [...byOrder.entries()].sort(([a], [b]) => a - b).map(([, step]) => step);
};

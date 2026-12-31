type Due = { expiresAt: string };

/**
 * The sendings set among the signings by their due date. The signings keep the server's order: those still out by
 * due date, then the closed ones, which every sending comes before.
 */
export const mergeByDue = <S extends Due, E>(sendings: S[], signings: E[], dueOf: (signing: E) => string | null): ({ sending: S } | { signing: E })[] => {
  const waiting = [...sendings].sort((a, b) => a.expiresAt.localeCompare(b.expiresAt));
  const out: ({ sending: S } | { signing: E })[] = [];
  for (const signing of signings) {
    const due = dueOf(signing);
    while (waiting.length > 0 && (due === null || waiting[0].expiresAt.slice(0, 10) <= due.slice(0, 10))) out.push({ sending: waiting.shift()! });
    out.push({ signing });
  }
  return [...out, ...waiting.map((sending) => ({ sending }))];
};

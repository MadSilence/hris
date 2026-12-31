/** The signed-in person moved to the top of a people list, if the list holds them; the others keep their order. */
export function selfFirst<T extends { id: string }>(items: readonly T[], selfId: string | undefined): T[] {
  if (!selfId) return [...items];
  const at = items.findIndex((item) => item.id === selfId);
  if (at <= 0) return [...items];
  return [items[at], ...items.slice(0, at), ...items.slice(at + 1)];
}

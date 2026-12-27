/** A slash that asks for the list of fields: where it stands and what was typed after it, up to the caret. */
export type Slash = { node: Text; start: number; end: number; query: string };

/** What stands just before a text node: its neighbour's last character, or null at the start of a line. */
const endsBefore = (node: Node, root: HTMLElement): string | null => {
  const previous = node.previousSibling;
  if (!previous) return null;
  if (previous.nodeType === 3) return (previous.nodeValue ?? "") === "" ? endsBefore(previous, root) : (previous.nodeValue ?? "").slice(-1);
  const el = previous as HTMLElement;
  return el.hasAttribute?.("data-token") ? "x" : null;
};

/** The slash the caret is typing after: at the start of a line or after a space — "and/or" stays plain text. */
export const slashBeforeCaret = (root: HTMLElement): Slash | null => {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return null;
  const { startContainer, startOffset } = sel.getRangeAt(0);
  if (startContainer.nodeType !== 3 || !root.contains(startContainer)) return null;
  const node = startContainer as Text;
  const typed = node.data.slice(0, startOffset);
  const start = typed.lastIndexOf("/");
  if (start < 0) return null;
  const before = start > 0 ? typed[start - 1] : endsBefore(node, root);
  if (before !== null && !/\s/.test(before)) return null;
  const query = typed.slice(start + 1);
  if (/^\s|\n/.test(query)) return null;
  return { node, start, end: startOffset, query: query.replace(/\s/g, " ") };
};

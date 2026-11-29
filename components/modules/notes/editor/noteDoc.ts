/*
 * A note's body as data: the composer's ProseMirror JSON (`NoteBody` on the backend validates the same shape).
 */

export type NoteMark = { type: string; attrs?: Record<string, unknown> };
export type NoteNode = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: NoteNode[];
  marks?: NoteMark[];
  text?: string;
};

export const EMPTY_NOTE: NoteNode = { type: "doc", content: [] };

/** A stored body, or an empty document when it is missing or not a document. */
export const parseNote = (body: string | null | undefined): NoteNode => {
  if (!body) return EMPTY_NOTE;
  try {
    const parsed = JSON.parse(body) as NoteNode;
    return parsed && parsed.type === "doc" ? parsed : EMPTY_NOTE;
  } catch {
    return EMPTY_NOTE;
  }
};

/** https and mailto only — the backend refuses anything else, and the view draws anything else as text. */
export const isSafeNoteHref = (href: unknown): href is string => {
  if (typeof href !== "string") return false;
  const h = href.trim().toLowerCase();
  return h.length <= 2000 && (h.startsWith("https://") || h.startsWith("mailto:"));
};

/** Plain text, blocks on their own lines, a mention as "@name". */
export const notePlainText = (node: NoteNode): string => {
  const out: string[] = [];
  const walk = (n: NoteNode) => {
    if (n.type === "text") {
      out.push(n.text ?? "");
      return;
    }
    if (n.type === "mention") {
      out.push(`@${String(n.attrs?.label ?? "")}`);
      return;
    }
    if (n.type === "hardBreak") {
      out.push("\n");
      return;
    }
    (n.content ?? []).forEach(walk);
    // A list item holds a paragraph, which ends its own line: the item adds none of its own.
    if (n.type === "paragraph") out.push("\n");
  };
  walk(node);
  return out.join("").replace(/\n{3,}/g, "\n\n").trim();
};

/** No text and no mention: an empty note (files alone still make a note). */
export const isEmptyNote = (node: NoteNode): boolean => notePlainText(node).trim() === "";

/**
 * The first line of a note, for the task's title (N07b): a list's first item when the note opens with one, at most 120
 * characters, cut at a word.
 */
export const noteFirstLine = (node: NoteNode): string => {
  const text = notePlainText(node);
  const line = (text.split("\n").find((l) => l.trim()) ?? "").trim();
  if (line.length <= 120) return line;
  const cut = line.lastIndexOf(" ", 120);
  return `${(cut > 60 ? line.slice(0, cut) : line.slice(0, 120)).trim()}…`;
};

/** The quote of a note in the task dialog, on one line (N07b): paragraphs run on, a list's items are joined by commas. */
export const noteOneLine = (node: NoteNode): string => {
  const blocks = (node.content ?? []).map((block) => {
    if (block.type === "bulletList" || block.type === "orderedList") {
      return (block.content ?? []).map((item) => notePlainText(item).replace(/\s+/g, " ").trim()).filter(Boolean).join(", ");
    }
    return notePlainText(block).replace(/\s+/g, " ").trim();
  });
  return blocks.filter(Boolean).join(" ");
};

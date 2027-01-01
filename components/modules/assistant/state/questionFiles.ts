import type { AttachedFile } from "@/models/assistant";

/** Questions whose files are held at once: a file's text can be long, and only recent questions are asked again. */
const HELD = 20;

/**
 * The files of the questions asked since the page opened, with their text. A saved chat keeps only a file's name, so
 * the text lives here, in memory, for asking the same question again.
 */
const held = new Map<string, AttachedFile[]>();

export const keepFiles = (messageId: string, files: AttachedFile[]): void => {
  if (files.length === 0) return;
  held.set(messageId, files);
  for (const oldest of held.keys()) {
    if (held.size <= HELD) break;
    held.delete(oldest);
  }
};

/** The files a question was asked with, or null when their text is gone. One that was never readable has none to lose. */
export const filesOf = (messageId: string, saved: AttachedFile[] = []): AttachedFile[] | null => {
  const files = held.get(messageId);
  if (files) return files;
  return saved.every((file) => file.unreadable) ? saved : null;
};

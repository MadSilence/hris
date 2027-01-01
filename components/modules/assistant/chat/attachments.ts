import type { AttachedFile } from "@/models/assistant";

/** What one file may carry into a question; the server refuses more. */
export const MAX_ATTACHED_CHARS = 60_000;
/** Bigger than this is not read at all: a text file this size would be cut anyway. */
const MAX_READ_BYTES = 1_000_000;

const TEXT_TYPES = ["application/json", "application/xml", "application/x-yaml", "application/yaml", "application/csv"];
const TEXT_ENDINGS = [".md", ".markdown", ".txt", ".csv", ".tsv", ".json", ".xml", ".yaml", ".yml", ".log", ".html", ".htm"];

const isText = (file: { name: string; type: string }) =>
  file.type.startsWith("text/") ||
  TEXT_TYPES.includes(file.type) ||
  TEXT_ENDINGS.some((ending) => file.name.toLowerCase().endsWith(ending));

/**
 * A file as the question carries it: its text when the browser can read it as text, or why it cannot. PDFs, images
 * and office files are not read — they are said as unreadable rather than silently answered without.
 */
export const readAttachment = async (file: File): Promise<AttachedFile> => {
  const base = { name: file.name, size: file.size, type: file.type };
  if (!isText(file)) return { ...base, unreadable: "type" };
  if (file.size > MAX_READ_BYTES) return { ...base, unreadable: "size" };
  const text = (await file.text()).trim();
  if (!text) return { ...base, unreadable: "empty" };
  if (text.length > MAX_ATTACHED_CHARS) return { ...base, unreadable: "size" };
  return { ...base, text };
};

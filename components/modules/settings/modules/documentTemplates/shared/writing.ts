/*
 * What this tab knows of a template noddo AI is writing: the words it was described in, and the line of the chat that
 * says how it goes. Kept past the page: the editor answers in the chat, and a draft that failed gives the words back.
 */
export type Writing = { description: string; chatId: string | null; messageId: string | null };

const KEY = "noddo.templateWriting.";
const FAILED = "noddo.templateWriting.failed";

const put = (key: string, value: string) => {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // A blocked storage forgets the words; the draft itself is on the server.
  }
};
const take = (key: string): string | null => {
  try {
    const value = window.sessionStorage.getItem(key);
    window.sessionStorage.removeItem(key);
    return value;
  } catch {
    return null;
  }
};

export const keepWriting = (id: string, writing: Writing) => put(KEY + id, JSON.stringify(writing));

/** Read once: whoever reads it answers for it. */
export const takeWriting = (id: string): Writing | null => {
  const kept = take(KEY + id);
  return kept ? (JSON.parse(kept) as Writing) : null;
};

export const keepFailedDescription = (description: string) => put(FAILED, description);
export const takeFailedDescription = () => take(FAILED);

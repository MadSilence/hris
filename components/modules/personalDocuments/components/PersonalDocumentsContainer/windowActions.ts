import { messageForError } from "@/lib/errors/errorMessages";

/** The windows show what the dictionary says, not the backend's technical wording. */
export const messageOf = (error: unknown): string | null => (error ? messageForError(error) : null);

/** A window closes on success only: a refusal stays in it, read from the mutation's own error. */
export const runAndClose = async (action: Promise<unknown>, close: () => void) => {
  try {
    await action;
    close();
  } catch {
    // Shown inside the window.
  }
};

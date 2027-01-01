import { savesArrived } from "@/lib/feedback/savesOnTheirWay";

/** What each self-saving editor saves; its saves and its read name the same thing. */
export const savingKeys = {
  formAnswers: (recipientId: string) => `form:${recipientId}`,
  review: (assignmentId: string) => `review:${assignmentId}`,
  hubPage: (id: string) => `hub-page:${id}`,
  hubPost: (id: string) => `hub-post:${id}`,
  form: (id: string) => `form-itself:${id}`,
  documentTemplate: (id: string) => `document-template:${id}`,
};

/**
 * The read an editor starts from. An editor keeps what is typed in its own state and starts it once, so a copy left by
 * the last opening would bring the old text back, and the next save would write it over the new one. Nothing outlives
 * the editor, a read cut short included, and a save still on its way is waited for.
 */
export const editorRead = <T>(read: () => Promise<T>, saving?: string) => ({
  queryFn: async ({ signal }: { signal: AbortSignal }): Promise<T> => {
    if (saving) await savesArrived(saving);
    // Asking for the signal is what lets a closed editor's read be cancelled rather than kept.
    if (signal.aborted) throw signal.reason;
    return read();
  },
  gcTime: 0,
});

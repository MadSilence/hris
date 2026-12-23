/** The doctor's note of a request: asked for later, waited for, in, or no longer asked for. */
export type TimeOffNoteDTO = {
  state: "AHEAD" | "WAITING" | "UPLOADED" | "WITHDRAWN";
  /** The day of the leave it is needed from; null for leave of any length. */
  fromDay: number | null;
  askedOn: string | null;
  taskId: string | null;
  uploadedAt: string | null;
  /** The file, only for a reader who may open the person's documents. */
  documentId: string | null;
  documentName: string | null;
};

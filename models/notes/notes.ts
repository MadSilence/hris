/*
 * The Notes tab's shapes (development_plan/PROFILE_NOTES_PLAN.md; the backend's `NoteDTOs`). A body is the composer's
 * ProseMirror JSON as a string; it is drawn from the JSON, never as HTML (`NoteBodyView`).
 */

export type NotePerson = {
  id: string;
  name: string;
  avatarUrl: string | null;
  /** False for somebody who left — the grey avatar and "No longer at …" (NX09). */
  active: boolean;
};

export type NoteFile = {
  id: string;
  name: string;
  contentType: string;
  size: number;
  /** Shown in place as a preview (N06, N14); anything else is a chip that downloads. */
  image: boolean;
};

/** "Task for {name} · due {date}" (N07d) — present only for the task's assignee and its creator. */
export type NoteTaskLink = {
  id: string;
  title: string;
  assigneeName: string | null;
  dueDate: string | null;
  done: boolean;
};

export type Note = {
  id: string;
  subjectUserId: string;
  author: NotePerson | null;
  body: string;
  createdAt: string;
  editedAt: string | null;
  /** Set only when somebody other than the author edited it — the System Owner (NX09, "Edited by {name}"). */
  editedBy: NotePerson | null;
  visibleToSubject: boolean;
  pinned: boolean;
  files: NoteFile[];
  task: NoteTaskLink | null;
  /** Edit, show / hide and delete: its author, or the System Owner (N08 vs N08b, N08c). */
  canChange: boolean;
};

/** `READER` — somebody with the right on the person; `SUBJECT` — the person, read-only (N15). */
export type NotesViewer = { mode: "READER" | "SUBJECT"; canWrite: boolean };

export type NotesPage = {
  viewer: NotesViewer;
  /** Every note the reader may see, pinned included; with a search, the matches. */
  total: number;
  /** On the first page of an unfiltered read only; a search keeps everything in time order (N11). */
  pinned: Note[];
  items: Note[];
  nextCursor: string | null;
};

/** Create, and a partial edit: a field left out is left as it is. */
export type NoteWrite = {
  body?: string;
  visibleToSubject?: boolean;
  fileIds?: string[];
};

export type NoteTaskCreate = { title: string; assigneeUserId: string | null; dueDate: string | null };

export type NoteCandidate = {
  id: string;
  name: string;
  avatarUrl: string | null;
  jobTitle: string | null;
  officeName: string | null;
  /** False — the quiet line of N07c under "For". */
  canSeeNotes: boolean;
  /** SHE / HE / THEY (`models/user/pronouns`); null when not said, or not for this reader — the line reads "They’ll". */
  pronouns?: string | null;
};

export type NoteCreated = { id: string };

/** The bytes of a note's file, through the session-bound route: never a public address. */
export const noteFileUrl = (userId: string, fileId: string): string => `/api/users/${userId}/notes/files/${fileId}`;

/** The note's own address: the person's Notes tab with the note's id (Copy link, N18; opened from it, N19). */
export const noteLinkPath = (userId: string, noteId: string): string => `/organization/people/${userId}/notes?note=${noteId}`;

/** "Over 25 MB — not added" (NX08): the backend's `NoteFileService.MAX_BYTES`. */
export const NOTE_FILE_MAX_BYTES = 25 * 1024 * 1024;

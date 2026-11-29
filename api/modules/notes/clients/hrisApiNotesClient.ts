import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { Note, NoteCandidate, NoteCreated, NotesPage, NoteTaskCreate, NoteWrite } from "@/models/notes";

const query = (params: Record<string, string | null | undefined>): string => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) search.set(key, value);
  const text = search.toString();
  return text ? `?${text}` : "";
};

const body = <T extends object>(value: T): Record<string, unknown> => value as unknown as Record<string, unknown>;

/** The Notes tab's backend URLs (`/users/{userId}/notes/**`), one method per endpoint. No logic. */
export class HrisApiNotesClient {
  list = (userId: string, params: { q: string | null; cursor: string | null }) =>
    hrisApiClient.get<NotesPage>(`/users/${userId}/notes${query(params)}`);
  get = (userId: string, noteId: string) => hrisApiClient.get<Note>(`/users/${userId}/notes/${noteId}`);
  people = (userId: string, params: { q: string | null; withAccessOnly: boolean }) =>
    hrisApiClient.get<NoteCandidate[]>(
      `/users/${userId}/notes/people${query({ q: params.q, withAccessOnly: params.withAccessOnly ? "true" : null })}`,
    );
  file = (userId: string, fileId: string): Promise<Response> =>
    hrisApiClient.fetch(`/users/${userId}/notes/files/${fileId}`, "*/*");

  create = (userId: string, write: NoteWrite) => hrisApiClient.post<NoteCreated>(`/users/${userId}/notes/create`, body(write));
  update = (userId: string, noteId: string, write: NoteWrite) =>
    hrisApiClient.patch<void, NoteWrite>(`/users/${userId}/notes/${noteId}`, write);
  pin = (userId: string, noteId: string) => hrisApiClient.post<void>(`/users/${userId}/notes/${noteId}/pin`);
  unpin = (userId: string, noteId: string) => hrisApiClient.post<void>(`/users/${userId}/notes/${noteId}/unpin`);
  remove = (userId: string, noteId: string) => hrisApiClient.post<void>(`/users/${userId}/notes/${noteId}/delete`);
  restore = (userId: string, noteId: string) => hrisApiClient.post<void>(`/users/${userId}/notes/${noteId}/restore`);
  makeTask = (userId: string, noteId: string, task: NoteTaskCreate) =>
    hrisApiClient.post<NoteCreated>(`/users/${userId}/notes/${noteId}/task`, body(task));
}

export const hrisApiNotesClient = new HrisApiNotesClient();

import { hrisApiNotesClient } from "@/api/modules/notes/clients";
import { resolveBackendAssetUrl } from "@/api/modules/users/mappers/userMapper/resolveBackendAssetUrl";
import type { Note, NoteCandidate, NotePerson, NotesPage, NoteTaskCreate, NoteWrite } from "@/models/notes";

/** Every avatar as a page writes it: the backend's `/uploads/…` path, relative. */
const person = (p: NotePerson | null): NotePerson | null => (p ? { ...p, avatarUrl: resolveBackendAssetUrl(p.avatarUrl) } : null);
const note = (n: Note): Note => ({ ...n, author: person(n.author), editedBy: person(n.editedBy) });
const candidate = (c: NoteCandidate): NoteCandidate => ({ ...c, avatarUrl: resolveBackendAssetUrl(c.avatarUrl) });

/**
 * The seam for the Notes tab: every transport calls this. Nothing is filtered here — who reads which note, and who may
 * change one, is Java's answer (`NoteAccess`).
 */
export class HrisApiNotesService {
  list = async (userId: string, params: { q: string | null; cursor: string | null }): Promise<NotesPage> => {
    const page = await hrisApiNotesClient.list(userId, params);
    return { ...page, pinned: page.pinned.map(note), items: page.items.map(note) };
  };
  get = async (userId: string, noteId: string): Promise<Note> => note(await hrisApiNotesClient.get(userId, noteId));
  people = async (userId: string, params: { q: string | null; withAccessOnly: boolean }): Promise<NoteCandidate[]> =>
    (await hrisApiNotesClient.people(userId, params)).map(candidate);
  file = (userId: string, fileId: string) => hrisApiNotesClient.file(userId, fileId);

  create = (userId: string, write: NoteWrite) => hrisApiNotesClient.create(userId, write);
  update = (userId: string, noteId: string, write: NoteWrite) => hrisApiNotesClient.update(userId, noteId, write);
  pin = (userId: string, noteId: string, pinned: boolean) =>
    pinned ? hrisApiNotesClient.pin(userId, noteId) : hrisApiNotesClient.unpin(userId, noteId);
  remove = (userId: string, noteId: string) => hrisApiNotesClient.remove(userId, noteId);
  restore = (userId: string, noteId: string) => hrisApiNotesClient.restore(userId, noteId);
  makeTask = (userId: string, noteId: string, task: NoteTaskCreate) => hrisApiNotesClient.makeTask(userId, noteId, task);
}

export const hrisApiNotesService = new HrisApiNotesService();

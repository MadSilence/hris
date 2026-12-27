"use server";

// Every export is an explicit `async function`: Next refuses anything else in a "use server" file.

import { hrisApiNotesService } from "@/api/modules/notes/services";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";
import type { NoteCreated, NoteTaskCreate, NoteWrite } from "@/models/notes";

export async function createNoteAction(input: { userId: string; write: NoteWrite }): Promise<ActionResult<NoteCreated>> {
  return runAction("createNoteAction", () => hrisApiNotesService.create(input.userId, input.write));
}

export async function updateNoteAction(input: { userId: string; noteId: string; write: NoteWrite }): Promise<ActionResult<void>> {
  return runAction("updateNoteAction", () => hrisApiNotesService.update(input.userId, input.noteId, input.write));
}

export async function pinNoteAction(input: { userId: string; noteId: string; pinned: boolean }): Promise<ActionResult<void>> {
  return runAction("pinNoteAction", () => hrisApiNotesService.pin(input.userId, input.noteId, input.pinned));
}

export async function deleteNoteAction(input: { userId: string; noteId: string }): Promise<ActionResult<void>> {
  return runAction("deleteNoteAction", () => hrisApiNotesService.remove(input.userId, input.noteId));
}

export async function restoreNoteAction(input: { userId: string; noteId: string }): Promise<ActionResult<void>> {
  return runAction("restoreNoteAction", () => hrisApiNotesService.restore(input.userId, input.noteId));
}

export async function makeNoteTaskAction(input: {
  userId: string;
  noteId: string;
  task: NoteTaskCreate;
}): Promise<ActionResult<NoteCreated>> {
  return runAction("makeNoteTaskAction", () => hrisApiNotesService.makeTask(input.userId, input.noteId, input.task));
}

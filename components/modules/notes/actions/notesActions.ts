"use server";

// Every export is an explicit `async function`: Next refuses anything else in a "use server" file.

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisApiNotesService } from "@/api/modules/notes/services";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";
import type { NoteCreated, NoteTaskCreate, NoteWrite } from "@/models/notes";

async function run<T>(context: string, body: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await body() };
  } catch (error) {
    return toActionError(error, context);
  }
}

export async function createNoteAction(input: { userId: string; write: NoteWrite }): Promise<ActionResult<NoteCreated>> {
  return run("createNoteAction", () => hrisApiNotesService.create(input.userId, input.write));
}

export async function updateNoteAction(input: { userId: string; noteId: string; write: NoteWrite }): Promise<ActionResult<void>> {
  return run("updateNoteAction", () => hrisApiNotesService.update(input.userId, input.noteId, input.write));
}

export async function pinNoteAction(input: { userId: string; noteId: string; pinned: boolean }): Promise<ActionResult<void>> {
  return run("pinNoteAction", () => hrisApiNotesService.pin(input.userId, input.noteId, input.pinned));
}

export async function deleteNoteAction(input: { userId: string; noteId: string }): Promise<ActionResult<void>> {
  return run("deleteNoteAction", () => hrisApiNotesService.remove(input.userId, input.noteId));
}

export async function restoreNoteAction(input: { userId: string; noteId: string }): Promise<ActionResult<void>> {
  return run("restoreNoteAction", () => hrisApiNotesService.restore(input.userId, input.noteId));
}

export async function makeNoteTaskAction(input: {
  userId: string;
  noteId: string;
  task: NoteTaskCreate;
}): Promise<ActionResult<NoteCreated>> {
  return run("makeNoteTaskAction", () => hrisApiNotesService.makeTask(input.userId, input.noteId, input.task));
}

"use client";

import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { ActionResult } from "@/lib/errors/withActionError";
import type { Note, NoteCandidate, NotesPage } from "@/models/notes";

/** Every key of the Notes tab starts with `NOTES` and the person, so one invalidation refreshes their tab. */
export const notesQueryKeys = {
  root: ["NOTES"] as const,
  person: (userId: string) => ["NOTES", userId] as const,
  list: (userId: string, q: string) => ["NOTES", userId, "LIST", q] as const,
  one: (userId: string, noteId: string) => ["NOTES", userId, "ONE", noteId] as const,
  people: (userId: string, q: string, withAccessOnly: boolean) => ["NOTES", userId, "PEOPLE", q, withAccessOnly] as const,
};

const qs = (params: Record<string, string | null | undefined>): string => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) search.set(key, value);
  const text = search.toString();
  return text ? `?${text}` : "";
};

/** The tab's timeline: 20 a page, the next page when the reader nears the end (NX03). A search reads from the start. */
export const useNotes = (userId: string, q: string) => {
  const { internalApiClient } = useAppDataContext();
  return useInfiniteQuery<NotesPage>({
    queryKey: notesQueryKeys.list(userId, q.trim()),
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) =>
      internalApiClient.get<NotesPage>(`/users/${userId}/notes${qs({ q: q.trim() || null, cursor: pageParam as string | null })}`),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    placeholderData: keepPreviousData,
  });
};

/** One note, for a link (N19–N21). A refusal or a missing note is an answer here, not a failure to retry. */
export const useNote = (userId: string, noteId: string | null) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<Note>({
    queryKey: notesQueryKeys.one(userId, noteId ?? ""),
    queryFn: () => internalApiClient.get<Note>(`/users/${userId}/notes/${noteId}`),
    enabled: Boolean(noteId),
    retry: false,
  });
};

/** People for "@" (only those who may read the notes) and for "For" (everybody, marked). */
export const useNotePeople = (userId: string, q: string, withAccessOnly: boolean, enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<NoteCandidate[]>({
    queryKey: notesQueryKeys.people(userId, q.trim(), withAccessOnly),
    queryFn: () =>
      internalApiClient.get<NoteCandidate[]>(
        `/users/${userId}/notes/people${qs({ q: q.trim() || null, withAccessOnly: withAccessOnly ? "true" : null })}`,
      ),
    enabled,
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });
};

export const useInvalidateNotes = (userId: string) => {
  const client = useQueryClient();
  return useCallback(() => client.invalidateQueries({ queryKey: notesQueryKeys.person(userId) }), [client, userId]);
};

/** A refusal carried out of an action: the catalogue's words, with the backend's code to branch on. */
export class NoteActionError extends Error {
  public readonly code?: string;
  public constructor(message: string, code?: string) {
    super(message);
    this.name = "NoteActionError";
    this.code = code;
  }
}

/** An ERROR envelope becomes a rejected promise — what react-query needs. The text is already the dictionary's. */
export const unwrapNote = <T,>(result: ActionResult<T>): T => {
  if (result.status === ActionStatus.ERROR) throw new NoteActionError(result.errorMessage ?? "", result.code);
  return result.data as T;
};

/** One server action as a mutation; the person's tab is read again after it. */
export const useNoteMutation = <I, T>(userId: string, action: (input: I) => Promise<ActionResult<T>>) => {
  const invalidate = useInvalidateNotes(userId);
  return useMutation<T, Error, I>({
    mutationFn: async (input: I) => unwrapNote(await action(input)),
    onSuccess: () => void invalidate(),
  });
};

"use client";

import { useRef, useState } from "react";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { ApiError } from "@/components/clients/exceptions";
import type { PeopleImportFileResultDTO, PeopleImportKind } from "@/api/modules/peopleImport/dto";
import { errorCodes } from "@/lib/errors/codes";
import { messageForCode, messageForError } from "@/lib/errors/errorMessages";
import { newId } from "@/lib/newId";

export const MAX_FILE_MB = 5;

export type DroppedFile = {
  key: string;
  name: string;
  state: "waiting" | "reading" | "read" | "unread" | "notUploaded";
  /** Why it could not be read, in words. */
  reason: string | null;
  /** It was read and is about something else. */
  foreign: boolean;
  /** Its columns fit no kind: the reader may say what is in it. */
  unrecognised: boolean;
  kind: PeopleImportKind | null;
  /** Null for one found inside an archive: it cannot be sent again alone. */
  file: File | null;
};

const FOREIGN: readonly string[] = [
  errorCodes.peopleImport.KIND_UNRECOGNISED,
  errorCodes.peopleImport.ARCHIVE_EMPTY,
  errorCodes.peopleImport.FILE_EMPTY,
  errorCodes.peopleImport.FILE_NO_ROWS,
];

const FRESH = { reason: null, foreign: false, unrecognised: false } as const;

const isArchive = (file: File) => /\.zip$/i.test(file.name);

/** The files dropped, sent one after another into a batch the page names, and what became of each. */
export const useImportFiles = (tooLarge: string, onRead: (batchId: string) => void, onGivenUp: (batchId: string) => void) => {
  const { internalApiClient } = useAppDataContext();
  const [files, setFiles] = useState<DroppedFile[]>([]);
  const batch = useRef(newId());

  const send = async (dropped: DroppedFile): Promise<DroppedFile[]> => {
    const file = dropped.file as File;
    if (file.size > MAX_FILE_MB * 1024 * 1024) return [{ ...dropped, state: "unread", reason: tooLarge }];
    try {
      const form = new FormData();
      form.append("file", file, file.name);
      if (dropped.kind) form.append("kind", dropped.kind);
      const response = await internalApiClient.fetch(`/people-imports/batches/${batch.current}/files`, { method: "POST", body: form });
      const results = (await response.json()) as PeopleImportFileResultDTO[];
      const refused = results.filter((result) => !result.file).map((result, index): DroppedFile => ({
        key: `${dropped.key}-${index}`,
        name: result.fileName,
        state: "unread",
        reason: messageForCode(result.code ?? undefined, undefined, result.params ?? undefined),
        foreign: FOREIGN.includes(result.code ?? ""),
        unrecognised: result.code === errorCodes.peopleImport.KIND_UNRECOGNISED && !isArchive(file),
        kind: null,
        file: isArchive(file) ? null : file,
      }));
      return results.some((result) => result.file) ? [{ ...dropped, state: "read", reason: null }, ...refused] : refused;
    } catch (error) {
      const refused = error instanceof ApiError && error.status !== undefined && error.status >= 400 && error.status < 500;
      return [{
        ...dropped,
        state: refused ? "unread" : "notUploaded",
        reason: refused ? messageForError(error) : null,
        foreign: error instanceof ApiError && FOREIGN.includes(error.code ?? ""),
      }];
    }
  };

  /** Sends everything waiting; with nothing left to settle the batch is ready. */
  const run = async (list: DroppedFile[]) => {
    let current = list;
    const show = (next: DroppedFile[]) => {
      current = next;
      setFiles(next);
    };
    show(current);
    for (const waiting of list.filter((file) => file.state === "waiting")) {
      show(current.map((file) => (file.key === waiting.key ? { ...file, state: "reading" } : file)));
      const settled = await send(waiting);
      show(current.flatMap((file) => (file.key === waiting.key ? settled : [file])));
    }
    settle(current);
  };

  const handOver = () => {
    setFiles([]);
    onRead(batch.current);
  };

  const settle = (list: DroppedFile[]) => {
    if (list.length > 0 && list.every((file) => file.state === "read")) handOver();
  };

  return {
    files,
    busy: files.some((file) => file.state === "waiting" || file.state === "reading"),
    drop: (added: File[]) => {
      if (added.length === 0) return;
      batch.current = newId();
      void run(added.map((file) => ({ key: newId(), name: file.name, state: "waiting", ...FRESH, kind: null, file })));
    },
    /** Sends one again, as this kind when the reader has said what is in it. */
    again: (key: string, kind: PeopleImportKind | null = null) =>
      void run(files.map((file) => (file.key === key ? { ...file, state: "waiting", ...FRESH, kind } : file))),
    remove: (key: string) => {
      const left = files.filter((file) => file.key !== key);
      setFiles(left);
      settle(left);
    },
    /** Goes on with what was read. */
    goOn: handOver,
    /** Back to the start; what the server had read already is given up with it. */
    clear: () => {
      if (files.some((file) => file.state === "read")) onGivenUp(batch.current);
      setFiles([]);
    },
  };
};

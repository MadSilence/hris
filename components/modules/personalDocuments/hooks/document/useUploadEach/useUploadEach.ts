"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import type { DocumentDTO } from "@/api/modules/documents/dto";
import { messageForError } from "@/lib/errors/errorMessages";
import { showSuccess } from "@/lib/errors/errorToast";
import { useCreateDocumentsFolder } from "../../documentsFolder/useCreateDocumentsFolder";
import { useUploadPersonalDocument } from "../useUploadPersonalDocument";
import { uploadFileKey, type UploadDocumentFormValues, type UploadFileStatus } from "../../../components/modals/UploadDocumentForm";

const uploadedKeys = (statuses: Record<string, UploadFileStatus>) =>
  Object.keys(statuses).filter((key) => statuses[key].state === "done");

/**
 * The upload window's work: one file after another, each with its own outcome — a refused one stays in the list with
 * why, the rest go in. `onDone` is called once every file is in.
 */
export const useUploadEach = ({
  userId,
  parentFolderId = null,
  onDone,
}: {
  userId: string;
  /** Where a folder typed in the window is made. */
  parentFolderId?: string | null;
  onDone: (uploaded: DocumentDTO[]) => void;
}) => {
  const t = useTranslations("organization");
  const tSigning = useTranslations("signing");
  const createFolder = useCreateDocumentsFolder();
  const uploadDocument = useUploadPersonalDocument();
  const [statuses, setStatuses] = useState<Record<string, UploadFileStatus>>({});
  const [uploaded, setUploaded] = useState<DocumentDTO[]>([]);
  const [uploading, setUploading] = useState(false);
  // A folder typed in the Folder field, once made: a retry of the files that failed goes into it again.
  const [newFolder, setNewFolder] = useState<{ name: string; id: string } | null>(null);
  // Closing the window ends its run: the file on its way lands, the rest are not sent.
  const run = useRef(0);
  const [error, setError] = useState<string | null>(null);

  const stop = () => {
    run.current++;
    setUploading(false);
  };

  const reset = () => {
    stop();
    setStatuses({});
    setUploaded([]);
    setNewFolder(null);
    setError(null);
  };

  const upload = async (_pressed: UploadDocumentFormValues, current: () => UploadDocumentFormValues) => {
    const mine = ++run.current;
    const stopped = () => run.current !== mine;
    const tried = new Set(uploadedKeys(statuses));
    const waiting = () => current().files.filter((f) => !tried.has(uploadFileKey(f)));
    let folder = newFolder;
    const done = [...uploaded];
    const names: string[] = [];
    let failed = 0;
    setUploading(true);
    setError(null);
    setStatuses((prev) => ({ ...prev, ...Object.fromEntries(waiting().map((f) => [uploadFileKey(f), { state: "waiting" as const }])) }));
    // The list and the fields are read again before each file: both stay live while the upload runs.
    for (let file = waiting()[0]; file; file = waiting()[0]) {
      const key = uploadFileKey(file);
      const now = current();
      let folderId = now.folderId;
      if (now.newFolderName) {
        if (folder?.name !== now.newFolderName) {
          try {
            const made = (await createFolder.mutateAsync({ userId, name: now.newFolderName, parentId: parentFolderId })) as
              { data?: { id?: string } } | undefined;
            if (made?.data?.id) {
              folder = { name: now.newFolderName, id: made.data.id };
              if (!stopped()) setNewFolder(folder);
            }
          } catch (e) {
            if (stopped()) return;
            setStatuses((prev) => Object.fromEntries(Object.entries(prev).filter(([, s]) => s.state !== "waiting")));
            setUploaded(done);
            setUploading(false);
            setError(messageForError(e));
            return;
          }
          if (stopped()) return;
        }
        folderId = folder?.id;
      }
      tried.add(key);
      setStatuses((prev) => ({ ...prev, [key]: { state: "uploading" } }));
      try {
        const result = await uploadDocument.mutateAsync({
          userId,
          file,
          folderId: folderId ?? null,
          categoryId: now.categoryId ?? null,
          visibility: now.visibility,
          expiresOn: now.expiresOn ?? null,
        });
        if (stopped()) return;
        if (result?.data) done.push(result.data);
        names.push(file.name);
        setStatuses((prev) => ({ ...prev, [key]: { state: "done" } }));
      } catch (e) {
        if (stopped()) return;
        failed++;
        setStatuses((prev) => ({ ...prev, [key]: { state: "failed", message: messageForError(e) } }));
      }
    }
    setUploaded(done);
    setUploading(false);
    if (failed > 0) return;
    showSuccess(names.length === 1
      ? tSigning("requests.uploadedToast", { name: names[0] })
      : t("documents.upload.filesUploaded", { count: names.length }));
    onDone(done);
  };

  return { upload, uploading, statuses, newFolder, error, reset, stop };
};

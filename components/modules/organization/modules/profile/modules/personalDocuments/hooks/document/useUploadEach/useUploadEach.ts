"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { DocumentDTO } from "@/api/modules/documents/dto";
import { messageForError } from "@/lib/errors/errorMessages";
import { showSuccess } from "@/lib/errors/errorToast";
import { useCreateDocumentsFolder } from "../../documentsFolder/useCreateDocumentsFolder";
import { useUploadPersonalDocument } from "../useUploadPersonalDocument";
import { uploadFileKey, type UploadDocumentFormValues, type UploadFileStatus } from "../../../components/modals/UploadDocumentForm";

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
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setStatuses({});
    setUploaded([]);
    setNewFolder(null);
    setError(null);
  };

  const upload = async (values: UploadDocumentFormValues) => {
    const todo = values.files.filter((f) => statuses[uploadFileKey(f)]?.state !== "done");
    setUploading(true);
    setError(null);
    let folderId = values.folderId;
    if (values.newFolderName) {
      if (newFolder?.name === values.newFolderName) {
        folderId = newFolder.id;
      } else {
        try {
          const made = (await createFolder.mutateAsync({ userId, name: values.newFolderName, parentId: parentFolderId })) as
            { data?: { id?: string } } | undefined;
          folderId = made?.data?.id;
          if (folderId) setNewFolder({ name: values.newFolderName, id: folderId });
        } catch (e) {
          setUploading(false);
          setError(messageForError(e) ?? "");
          return;
        }
      }
    }
    setStatuses((prev) => ({ ...prev, ...Object.fromEntries(todo.map((f) => [uploadFileKey(f), { state: "waiting" as const }])) }));
    const done = [...uploaded];
    let failed = 0;
    for (const file of todo) {
      const key = uploadFileKey(file);
      setStatuses((prev) => ({ ...prev, [key]: { state: "uploading" } }));
      try {
        const result = await uploadDocument.mutateAsync({
          userId,
          file,
          folderId: folderId ?? null,
          categoryId: values.categoryId ?? null,
          visibility: values.visibility,
          expiresOn: values.expiresOn ?? null,
        });
        if (result?.data) done.push(result.data);
        setStatuses((prev) => ({ ...prev, [key]: { state: "done" } }));
      } catch (e) {
        failed++;
        setStatuses((prev) => ({ ...prev, [key]: { state: "failed", message: messageForError(e) ?? "" } }));
      }
    }
    setUploaded(done);
    setUploading(false);
    if (failed > 0) return;
    showSuccess(todo.length === 1
      ? tSigning("requests.uploadedToast", { name: todo[0].name })
      : t("documents.upload.filesUploaded", { count: todo.length }));
    onDone(done);
  };

  return { upload, uploading, statuses, newFolder, error, reset };
};

"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisApiSigningService } from "@/api/modules/signing/services";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

/**
 * Uploading into a request for documents, and a document's expiry date. Java checks who may upload — the request is the asked person's permission for that one file.
 */

/** Edit expiry date: a new date, or none. */
export async function updateDocumentExpiryAction(documentId: string, expiresOn: string | null): Promise<ActionResult<void>> {
  try {
    await hrisApiSigningService.updateDetails(documentId, expiresOn ? { expiresOn } : { clearExpiresOn: true });
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "updateDocumentExpiryAction");
  }
}

/** The file, and its date when it has one — the request's folder and category are its own. */
export async function uploadForRequestAction(form: FormData): Promise<ActionResult<void>> {
  try {
    const taskId = String(form.get("taskId") ?? "");
    const file = form.get("file");
    const expiresOn = form.get("expiresOn");
    if (!(file instanceof File) || !taskId) throw new Error("A file and a request are needed");
    await hrisApiSigningService.uploadForRequest(taskId, file, typeof expiresOn === "string" && expiresOn ? expiresOn : null);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "uploadForRequestAction");
  }
}

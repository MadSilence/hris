"use client";

import { answered } from "@/lib/errors/answered";
import { ActionStatus } from "@/components/models/ActionStatus";
import { copyFormForAction } from "@/components/modules/forms/actions";
import { showActionError } from "@/lib/errors/errorToast";
import { openPendingTab } from "@/lib/navigation/pendingTab";
import { useFormPlace } from "./formInNewTab";

/**
 * Edit form: the place's own copy in a new tab — made the first time, so no other place changes. The place then
 * points at the copy. Without a place (a running process's task) the form itself opens.
 */
export const useEditFormInNewTab = () => {
  const place = useFormPlace();
  return async (formId: string, onCopied: (copyId: string) => void) => {
    if (!place) {
      window.open(`/forms/${formId}`, "_blank", "noopener");
      return;
    }
    const tab = openPendingTab();
    const result = await answered(copyFormForAction({ id: formId, usedBy: place }));
    if (result.status !== ActionStatus.SUCCESS || !result.data) {
      tab.close();
      showActionError(result);
      return;
    }
    if (result.data.id !== formId) onCopied(result.data.id);
    tab.go(`/forms/${result.data.id}`);
  };
};

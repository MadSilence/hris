import { Download01Icon } from "@hugeicons/core-free-icons";
import type { SelectionAction } from "@/components/ui/SelectionBar";
import { showActionError } from "@/lib/errors/errorToast";

/** The server's limit for one zip: the ids ride in the address, which holds only so many. */
export const ZIP_FILES = 100;

/** Download in a selection's bar. With more files than one zip takes it says so, on hover and when pressed. */
export const zipDownload = (ids: string[], words: { label: string; tooMany: string }): SelectionAction => {
  const action = { key: "download", label: words.label, icon: Download01Icon };
  if (ids.length > ZIP_FILES) {
    return { ...action, tooltip: words.tooMany, onClick: () => showActionError({ errorMessage: words.tooMany }) };
  }
  return { ...action, href: `/api/documents/batch/zip?${new URLSearchParams(ids.map((id) => ["ids", id])).toString()}` };
};

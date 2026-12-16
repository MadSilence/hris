import { FileVerifiedIcon, Note01Icon, SignatureIcon, UploadIcon, UserEditIcon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@/components/desact/icon";
import { requiresFile, type JoinerTask, type Material } from "@/models/lifecycle";

/** The page shows a task by what the joiner does with it, so a to-do that wants a file wears the upload. */
export const joinerTaskIcon = (task: JoinerTask): IconSvgElement => {
  if (needsUpload(task)) return UploadIcon;
  switch (task.kind) {
    case "SIGN":
      return SignatureIcon;
    case "ACKNOWLEDGE":
      return FileVerifiedIcon;
    case "FILL_FIELDS":
      return UserEditIcon;
    default:
      return Note01Icon;
  }
};

export const needsUpload = (task: JoinerTask): boolean => task.kind === "DOCUMENT" || requiresFile(task);

/** The handbook page an acknowledgement asks the joiner to read and agree to, when HR attached one. */
export const handbookMaterial = (task: JoinerTask): (Material & { pageId: string }) | null => {
  const page = (task.materials ?? []).find((m) => m.type === "PAGE" && m.pageId);
  return page ? { ...page, pageId: page.pageId as string } : null;
};

/** The first open task in the page's own order — the backend's, earliest due first. */
export const nextTask = (tasks: JoinerTask[]): JoinerTask | null => tasks.find((task) => task.status === "OPEN") ?? null;

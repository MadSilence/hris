/**
 * Uploaded files dragged from the list onto a folder tile. The ids travel under a type of our own, so a tile tells them
 * from files dropped from the computer while the drag is still over it — the browser shows only the types until the
 * drop.
 */
export const DOCUMENTS_DRAG_TYPE = "application/x-noddo-documents";

export const isDocumentsDrag = (dataTransfer: DataTransfer | null): boolean =>
  Boolean(dataTransfer?.types.includes(DOCUMENTS_DRAG_TYPE));

export const readDraggedDocuments = (dataTransfer: DataTransfer | null): string[] => {
  try {
    const ids: unknown = JSON.parse(dataTransfer?.getData(DOCUMENTS_DRAG_TYPE) || "[]");
    return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
};

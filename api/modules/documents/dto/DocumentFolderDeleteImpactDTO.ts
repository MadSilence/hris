/**
 * What deleting a folder would touch, counted at the moment of asking. Two pairs, because `MOVE_TO_PARENT` lifts only
 * the direct children while `TRASH_CONTENTS` takes the whole subtree.
 */
export interface DocumentFolderDeleteImpactDTO {
  name: string;
  /** Directly inside — what `MOVE_TO_PARENT` lifts. */
  documents: number;
  subfolders: number;
  /** Anywhere beneath, at any depth — what `TRASH_CONTENTS` takes. Includes the direct ones. */
  documentsInSubtree: number;
  subfoldersInSubtree: number;
}

/**
 * What happens to the contents. `MOVE_TO_PARENT` lifts them a level and keeps them; `TRASH_CONTENTS`
 * sends them to the trash with the folder — to the trash, never erased, because a document is
 * content and content is deleted softly.
 */
export type DocumentFolderDeleteStrategy = "MOVE_TO_PARENT" | "TRASH_CONTENTS";

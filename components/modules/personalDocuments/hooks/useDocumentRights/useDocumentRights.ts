"use client";

import { useCanAccess } from "@/components/auth/useAccess";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import type { User } from "@/models/user/User";

/**
 * What the reader may do with one person's documents. Their own space is theirs to fill; anybody else's follows the
 * server's answer about this person, since a right may reach only some people.
 */
export const useDocumentRights = (userId: string, owner: Pick<User, "capabilities"> | null | undefined) => {
  const { userId: readerId } = useCurrentUser();
  // In one's own space a file somebody else filed is for whoever manages documents over the whole company.
  const managesCompany = useCanAccess("PEOPLE.DOCUMENTS", "MANAGE", "COMPANY");
  const editsCompany = useCanAccess("PEOPLE.DOCUMENTS", "EDIT", "COMPANY");
  const onThem = owner?.capabilities?.["PEOPLE.DOCUMENTS"] ?? [];
  const isOwnSpace = readerId === userId;

  return {
    isOwnSpace,
    canEdit: isOwnSpace || onThem.includes("EDIT"),
    canAddFolders: isOwnSpace || onThem.includes("MANAGE"),
    managesFiles: isOwnSpace ? managesCompany : onThem.includes("MANAGE"),
    /** Requesting a document of them and sending one for signature: of oneself, for whoever edits the whole company's. */
    asksOwner: isOwnSpace ? editsCompany : onThem.includes("EDIT"),
    changesVisibility: onThem.includes("MANAGE"),
  };
};

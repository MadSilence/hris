"use client";

import { answered } from "@/lib/errors/answered";
import * as React from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { ActionStatus } from "@/components/models/ActionStatus";
import { showActionError } from "@/lib/errors/errorToast";
import type { PageTree } from "@/models/hub";
import { createHubPageAction } from "../actions";
import { hubQueryKeys } from "../hooks";

/** Where a page is started in a hub with no section: the Handbook, with the new section's card open. */
export const NEW_SECTION_HREF = "/hub/handbook?newSection=1";

/**
 * Creates a draft page and opens it in the editor. In a hub with no section yet it asks for the section first, in
 * place: `askSection` opens the inline new section card where the caller has one; without it the Handbook opens with
 * that card.
 */
export const useNewPage = (askSection?: () => void) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { internalApiClient } = useAppDataContext();
  const [busy, setBusy] = React.useState(false);

  const open = async (sectionId: string | null) => {
    setBusy(true);
    const result = await answered(createHubPageAction(sectionId));
    setBusy(false);
    if (result.status === ActionStatus.ERROR || !result.data) {
      showActionError(result);
      return;
    }
    router.push(`/hub/manage/pages/${result.data.id}/edit`);
  };

  const create = async (sectionId: string | null = null) => {
    if (sectionId === null) {
      setBusy(true);
      const tree = await queryClient
        .fetchQuery<PageTree>({
          queryKey: hubQueryKeys.tree,
          queryFn: () => internalApiClient.get<PageTree>("/hub/manage/pages"),
        })
        .catch(() => null);
      setBusy(false);
      if (tree && tree.sections.length === 0) {
        if (askSection) askSection();
        else router.push(NEW_SECTION_HREF);
        return;
      }
    }
    await open(sectionId);
  };

  return { busy, create };
};

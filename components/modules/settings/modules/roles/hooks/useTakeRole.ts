"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useInvalidateAccessQuery } from "@/components/auth/useAccess";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { PEOPLE_SEARCH_QK } from "@/components/modules/organization/hooks/usePeopleSearch/usePeopleSearch";
import type { Role } from "@/models/role/Role";
import { ROLES_QUERY_KEY } from "../utils/rolesQueryKeys";

/** Takes a role from somebody with Undo. `taken`: whom the list leaves out until the server has done it. */
export const useTakeRole = (role: Role) => {
  const t = useTranslations("roles.people");
  const queryClient = useQueryClient();
  const invalidateOwnAccess = useInvalidateAccessQuery();
  const [taken, setTaken] = React.useState<ReadonlySet<string>>(new Set());

  const take = async (userId: string, name: string) => {
    const back = () => setTaken((before) => new Set([...before].filter((id) => id !== userId)));
    const held = await holdWithUndo({
      kind: "ROLE_TAKE",
      targetId: userId,
      payload: { roleId: role.id },
      message: t("taken", { role: role.name, name }),
      invalidate: () => Promise.all([
        queryClient.invalidateQueries({ queryKey: [ROLES_QUERY_KEY] }),
        queryClient.invalidateQueries({ queryKey: [PEOPLE_SEARCH_QK] }),
        // Taking a role off oneself narrows what the screen may offer.
        invalidateOwnAccess(),
      ]),
      onUndone: back,
      onSettled: back,
    });
    if (held) setTaken((before) => new Set(before).add(userId));
  };
  return { taken, take };
};

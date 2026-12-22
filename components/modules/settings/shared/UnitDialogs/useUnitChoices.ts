"use client";

import { useState } from "react";
import { sumDescendantMembers } from "@/components/modules/settings/shared/sumDescendantMembers";
import type { UnitNode } from "./unitKind";

export type MembersStrategy = "UNASSIGN" | "MOVE_TO";

/**
 * What the reader chooses for the sub-units and the people. `cascade` is the strategy that takes the sub-units along:
 * only then are their people asked about too.
 */
export const useUnitChoices = <C extends string>(unit: UnitNode, allUnits: UnitNode[], initial: C, cascade: C) => {
  const [childrenStrategy, setChildrenStrategy] = useState<C>(initial);
  const [members, setMembers] = useState<MembersStrategy>("UNASSIGN");
  const [subMembers, setSubMembers] = useState<MembersStrategy>("UNASSIGN");

  const hasChildren = (unit.children?.length ?? 0) > 0;
  const hasMembers = unit.memberCount > 0;
  const parent = unit.parentId ? allUnits.find((node) => node.id === unit.parentId) ?? null : null;
  const cascading = hasChildren && childrenStrategy === cascade;
  const asksSubMembers = cascading && sumDescendantMembers(unit) > 0;
  // With no parent there is nowhere to move people.
  const membersStrategy: MembersStrategy = parent ? members : "UNASSIGN";
  const subMembersStrategy: MembersStrategy = parent ? subMembers : "UNASSIGN";
  const wantsMove =
    (hasMembers && membersStrategy === "MOVE_TO") || (asksSubMembers && subMembersStrategy === "MOVE_TO");

  return {
    childrenStrategy,
    setChildrenStrategy,
    membersStrategy,
    setMembers,
    subMembersStrategy,
    setSubMembers,
    hasChildren,
    hasMembers,
    asksSubMembers,
    cascading,
    parent,
    payload: {
      membersStrategy,
      subMembersStrategy: cascading ? subMembersStrategy : undefined,
      targetId: wantsMove && parent ? parent.id : null,
    },
  };
};

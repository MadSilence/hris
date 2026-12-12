"use client";

import { useTranslations } from "next-intl";
import React, { useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/desact/dialog";
import { Button } from "@/components/desact/button";
import { Label } from "@/components/desact/label";
import { RadioGroup, RadioGroupItem } from "@/components/desact/radio-group";
import { useDeleteTeam } from "@/components/modules/settings/modules/teams/hooks/useDeleteTeam/useDeleteTeam";
import type { TeamTreeNode } from "@/models/teams";
import type { TeamChildrenStrategy, TeamMembersStrategy } from "@/models/teams/DeleteTeamPayload";
import { FormError } from "@/components/feedback/FormError";
import {
  AssignmentRulesNotice,
  branchImpact,
  useAssignmentRulesImpact,
} from "@/components/modules/settings/shared/AssignmentRulesNotice";

type Props = {
  open: boolean;
  onClose: () => void;
  team: TeamTreeNode;
  allTeams: TeamTreeNode[];
  onDeleted: () => void;
};

function sumDescendantMembers(node: TeamTreeNode): number {
  let total = 0;
  for (const child of node.children ?? []) {
    total += child.memberCount + sumDescendantMembers(child);
  }
  return total;
}

export function DeleteTeamModal({ open, onClose, team, allTeams, onDeleted }: Props) {
  const t = useTranslations("structure.teams");
  const tShared = useTranslations("structure.shared");
  const tCommon = useTranslations("common");
  const deleteTeam = useDeleteTeam();
  const impact = useAssignmentRulesImpact("teams", team.id, open);
  const [childrenStrategy, setChildrenStrategy] = useState<TeamChildrenStrategy>("PROMOTE");
  const [membersStrategy, setMembersStrategy] = useState<TeamMembersStrategy>("UNASSIGN");
  const [subMembersStrategy, setSubMembersStrategy] = useState<TeamMembersStrategy>("UNASSIGN");

  const hasChildren = (team.children?.length ?? 0) > 0;
  const subMembersCount = sumDescendantMembers(team);
  const parent = team.parentId
    ? allTeams.find((t) => t.id === team.parentId) ?? null
    : null;

  const cascading = hasChildren && childrenStrategy === "DELETE_CASCADE";

  const effectiveMembersStrategy: TeamMembersStrategy =
    membersStrategy === "MOVE_TO" && !parent ? "UNASSIGN" : membersStrategy;
  const effectiveSubMembersStrategy: TeamMembersStrategy =
    subMembersStrategy === "MOVE_TO" && !parent ? "UNASSIGN" : subMembersStrategy;

  const wantsMove =
    effectiveMembersStrategy === "MOVE_TO" ||
    (cascading && subMembersCount > 0 && effectiveSubMembersStrategy === "MOVE_TO");

  const handleDelete = async () => {
    await deleteTeam.mutateAsync({
      id: team.id,
      childrenStrategy,
      membersStrategy: effectiveMembersStrategy,
      subMembersStrategy: cascading ? effectiveSubMembersStrategy : undefined,
      targetId: wantsMove && parent ? parent.id : null,
    });
    onDeleted();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("delete.title", { name: team.name })}</DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-2 text-body text-secondary">
          <p>{t("delete.intro")}</p>
          <AssignmentRulesNotice {...branchImpact(impact.data, cascading)} className="m-0" />

          {hasChildren && (
            <div className="space-y-2">
              <Label>{t("labels.subUnits")}</Label>
              <RadioGroup
                value={childrenStrategy}
                onValueChange={(v) => setChildrenStrategy(v as TeamChildrenStrategy)}
              >
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="PROMOTE" id="tcs-promote" />
                  <Label htmlFor="tcs-promote" className="mb-0 cursor-pointer font-normal">
                    {tShared("promoteToParent")}
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="DELETE_CASCADE" id="tcs-cascade" />
                  <Label htmlFor="tcs-cascade" className="mb-0 cursor-pointer font-normal">
                    {t("delete.deleteAllSub")}
                  </Label>
                </div>
              </RadioGroup>
            </div>
          )}

          <div className="space-y-2">
            <Label>{tShared("members")}</Label>
            <RadioGroup
              value={effectiveMembersStrategy}
              onValueChange={(v) => setMembersStrategy(v as TeamMembersStrategy)}
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="UNASSIGN" id="tms-unassign" />
                <Label htmlFor="tms-unassign" className="mb-0 cursor-pointer font-normal">
                  {t("delete.unassign")}
                </Label>
              </div>
              {parent && (
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="MOVE_TO" id="tms-move" />
                  <Label htmlFor="tms-move" className="mb-0 cursor-pointer font-normal">
                    {tShared("promoteToParentNamed", { parent: parent.name })}
                  </Label>
                </div>
              )}
            </RadioGroup>
          </div>

          {cascading && subMembersCount > 0 && (
            <div className="space-y-2">
              <Label>{t("labels.subMembers")}</Label>
              <RadioGroup
                value={effectiveSubMembersStrategy}
                onValueChange={(v) => setSubMembersStrategy(v as TeamMembersStrategy)}
              >
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="UNASSIGN" id="tsms-unassign" />
                  <Label htmlFor="tsms-unassign" className="mb-0 cursor-pointer font-normal">
                    {t("delete.unassignSub")}
                  </Label>
                </div>
                {parent && (
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="MOVE_TO" id="tsms-move" />
                    <Label htmlFor="tsms-move" className="mb-0 cursor-pointer font-normal">
                      {t("labels.promoteSubMembers", { parent: parent.name })}
                    </Label>
                  </div>
                )}
              </RadioGroup>
            </div>
          )}

          {deleteTeam.isError && (
            <FormError message={(deleteTeam.error as Error)?.message ?? tShared("errorOccurred")} />
          )}
        </div>

        <DialogFooter>
          <Button type="button" variant="secondary" onClick={onClose} disabled={deleteTeam.isPending}>
            {tCommon("actions.cancel")}
          </Button>
          <Button type="button" variant="destructive" onClick={handleDelete} disabled={deleteTeam.isPending}>
            {deleteTeam.isPending ? tCommon("actions.deleting") : tCommon("actions.delete")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

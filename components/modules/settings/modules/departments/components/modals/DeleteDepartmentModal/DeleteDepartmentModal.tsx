"use client";

import { useTranslations } from "next-intl";
import React, { useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/desact/dialog";
import { Button } from "@/components/desact/button";
import { Label } from "@/components/desact/label";
import { RadioGroup, RadioGroupItem } from "@/components/desact/radio-group";
import { useDeleteDepartment } from "@/components/modules/settings/modules/departments/hooks/useDeleteDepartment/useDeleteDepartment";
import type { DepartmentTreeNode } from "@/models/departments";
import type { DepartmentChildrenStrategy, DepartmentMembersStrategy } from "@/models/departments/DeleteDepartmentPayload";
import { FormError } from "@/components/feedback/FormError";
import {
  AssignmentRulesNotice,
  branchImpact,
  useAssignmentRulesImpact,
} from "@/components/modules/settings/shared/AssignmentRulesNotice";

type Props = {
  open: boolean;
  onClose: () => void;
  department: DepartmentTreeNode;
  allDepartments: DepartmentTreeNode[];
  onDeleted: () => void;
};

function sumDescendantMembers(node: DepartmentTreeNode): number {
  let total = 0;
  for (const child of node.children ?? []) {
    total += child.memberCount + sumDescendantMembers(child);
  }
  return total;
}

export function DeleteDepartmentModal({ open, onClose, department, allDepartments, onDeleted }: Props) {
  const t = useTranslations("structure.departments");
  const tShared = useTranslations("structure.shared");
  const tCommon = useTranslations("common");
  const deleteDepartment = useDeleteDepartment();
  const impact = useAssignmentRulesImpact("departments", department.id, open);
  const [childrenStrategy, setChildrenStrategy] = useState<DepartmentChildrenStrategy>("PROMOTE");
  const [membersStrategy, setMembersStrategy] = useState<DepartmentMembersStrategy>("UNASSIGN");
  const [subMembersStrategy, setSubMembersStrategy] = useState<DepartmentMembersStrategy>("UNASSIGN");

  const hasChildren = (department.children?.length ?? 0) > 0;
  const subMembersCount = sumDescendantMembers(department);
  const parent = department.parentId
    ? allDepartments.find((d) => d.id === department.parentId) ?? null
    : null;

  const cascading = hasChildren && childrenStrategy === "DELETE_CASCADE";

  const effectiveMembersStrategy: DepartmentMembersStrategy =
    membersStrategy === "MOVE_TO" && !parent ? "UNASSIGN" : membersStrategy;
  const effectiveSubMembersStrategy: DepartmentMembersStrategy =
    subMembersStrategy === "MOVE_TO" && !parent ? "UNASSIGN" : subMembersStrategy;

  const wantsMove =
    effectiveMembersStrategy === "MOVE_TO" ||
    (cascading && subMembersCount > 0 && effectiveSubMembersStrategy === "MOVE_TO");

  const handleDelete = async () => {
    await deleteDepartment.mutateAsync({
      id: department.id,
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
          <DialogTitle>{t("delete.title", { name: department.name })}</DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-2 text-body text-secondary">
          <p>{t("delete.intro")}</p>
          <AssignmentRulesNotice {...branchImpact(impact.data, cascading)} className="m-0" />

          {hasChildren && (
            <div className="space-y-2">
              <Label>{t("labels.subUnits")}</Label>
              <RadioGroup
                value={childrenStrategy}
                onValueChange={(v) => setChildrenStrategy(v as DepartmentChildrenStrategy)}
              >
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="PROMOTE" id="cs-promote" />
                  <Label htmlFor="cs-promote" className="mb-0 cursor-pointer font-normal">
                    {tShared("promoteToParent")}
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="DELETE_CASCADE" id="cs-cascade" />
                  <Label htmlFor="cs-cascade" className="mb-0 cursor-pointer font-normal">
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
              onValueChange={(v) => setMembersStrategy(v as DepartmentMembersStrategy)}
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="UNASSIGN" id="ms-unassign" />
                <Label htmlFor="ms-unassign" className="mb-0 cursor-pointer font-normal">
                  {t("delete.unassign")}
                </Label>
              </div>
              {parent && (
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="MOVE_TO" id="ms-move" />
                  <Label htmlFor="ms-move" className="mb-0 cursor-pointer font-normal">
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
                onValueChange={(v) => setSubMembersStrategy(v as DepartmentMembersStrategy)}
              >
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="UNASSIGN" id="sms-unassign" />
                  <Label htmlFor="sms-unassign" className="mb-0 cursor-pointer font-normal">
                    {t("delete.unassignSub")}
                  </Label>
                </div>
                {parent && (
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="MOVE_TO" id="sms-move" />
                    <Label htmlFor="sms-move" className="mb-0 cursor-pointer font-normal">
                      {t("labels.promoteSubMembers", { parent: parent.name })}
                    </Label>
                  </div>
                )}
              </RadioGroup>
            </div>
          )}

          {deleteDepartment.isError && (
            <FormError message={(deleteDepartment.error as Error)?.message ?? tShared("errorOccurred")} />
          )}
        </div>

        <DialogFooter>
          <Button type="button" variant="secondary" onClick={onClose} disabled={deleteDepartment.isPending}>
            {tCommon("actions.cancel")}
          </Button>
          <Button type="button" variant="destructive" onClick={handleDelete} disabled={deleteDepartment.isPending}>
            {deleteDepartment.isPending ? tCommon("actions.deleting") : tCommon("actions.delete")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

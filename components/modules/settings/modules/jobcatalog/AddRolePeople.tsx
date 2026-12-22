"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AssignPeopleModal } from "@/components/audience/assignment/AssignPeopleModal";
import { Button } from "@/components/desact/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/desact/dropdown-menu";
import type { JobRole, JobRolePosition } from "@/models/job";
import { jobCatalogQueryKeys } from "./hooks/useJobCatalog";

/** "Add people": at one level at once, at several after saying which — people are put on a position, not on a role. */
export const AddRolePeople: React.FC<{ role: JobRole }> = ({ role }) => {
  const t = useTranslations("structure.jobCatalog.role");
  const [target, setTarget] = React.useState<JobRolePosition | null>(null);
  const open = role.positions.filter((position) => !position.archived);
  const named = (position: JobRolePosition) =>
    position.levelName ? t("position", { role: role.name, level: position.levelName }) : role.name;
  if (open.length === 0) return null;

  return (
    <>
      {open.length === 1 ? (
        <Button type="button" onClick={() => setTarget(open[0])}>{t("addPeople")}</Button>
      ) : (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button">{t("addPeople")}</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            {open.map((position) => (
              <DropdownMenuItem key={position.id} onSelect={() => setTarget(position)}>
                {position.levelName ?? t("noLevel")}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      {target && (
        <AssignPeopleModal
          isOpen
          onCloseAction={() => setTarget(null)}
          basePath="/jobs"
          assignableId={target.id}
          assignableName={named(target)}
          kind="position"
          semantics="replace"
          invalidateKeys={[[...jobCatalogQueryKeys.families], [...jobCatalogQueryKeys.ladder], [...jobCatalogQueryKeys.roles]]}
        />
      )}
    </>
  );
};

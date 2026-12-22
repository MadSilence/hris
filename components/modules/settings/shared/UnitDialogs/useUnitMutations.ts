import { useActivateDepartment } from "@/components/modules/settings/modules/departments/hooks/useActivateDepartment/useActivateDepartment";
import { useArchiveDepartment } from "@/components/modules/settings/modules/departments/hooks/useArchiveDepartment/useArchiveDepartment";
import { useDeleteDepartment } from "@/components/modules/settings/modules/departments/hooks/useDeleteDepartment/useDeleteDepartment";
import { useDepartmentRestoreImpact } from "@/components/modules/settings/modules/departments/hooks/useDepartmentRestoreImpact/useDepartmentRestoreImpact";
import { useActivateTeam } from "@/components/modules/settings/modules/teams/hooks/useActivateTeam/useActivateTeam";
import { useArchiveTeam } from "@/components/modules/settings/modules/teams/hooks/useArchiveTeam/useArchiveTeam";
import { useDeleteTeam } from "@/components/modules/settings/modules/teams/hooks/useDeleteTeam/useDeleteTeam";
import { useTeamRestoreImpact } from "@/components/modules/settings/modules/teams/hooks/useTeamRestoreImpact/useTeamRestoreImpact";
import type { UnitKind } from "./unitKind";

// Both kinds' hooks are called each time: a hook cannot be chosen conditionally, and an idle mutation costs nothing.

export const useArchiveUnit = (kind: UnitKind) => {
  const department = useArchiveDepartment();
  const team = useArchiveTeam();
  return kind === "departments" ? department : team;
};

export const useDeleteUnit = (kind: UnitKind) => {
  const department = useDeleteDepartment();
  const team = useDeleteTeam();
  return kind === "departments" ? department : team;
};

export const useRestoreUnit = (kind: UnitKind) => {
  const department = useActivateDepartment();
  const team = useActivateTeam();
  return kind === "departments" ? department : team;
};

export const useUnitRestoreImpact = (kind: UnitKind, id: string) => {
  const department = useDepartmentRestoreImpact(kind === "departments" ? id : null);
  const team = useTeamRestoreImpact(kind === "teams" ? id : null);
  return kind === "departments" ? department : team;
};

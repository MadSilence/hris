import type { MoveTargets } from "@/components/modules/settings/shared/EndPlace";
import type { JobFamily } from "@/models/job";
import { familyRows } from "./catalogRows";
import { useJobFamilies } from "./hooks/useJobCatalog";

/** The live jobs people can be moved to, under their families, without the ones being emptied. */
export const jobMoveTargets = (families: JobFamily[], leaving: { familyId?: string; jobIds?: string[] }) =>
  familyRows(families)
    .filter(({ family }) => family.id !== leaving.familyId)
    .flatMap(({ family, roles }) =>
      roles
        .filter((role) => !leaving.jobIds?.includes(role.id))
        .map((role) => ({ value: role.id, label: role.name, group: family.name })),
    );

export const useJobMoveTargets = (leaving: { familyId?: string; jobIds?: string[] }): MoveTargets => {
  const families = useJobFamilies();
  return {
    options: jobMoveTargets(families.data ?? [], leaving),
    isLoading: families.isLoading,
    isError: families.isError,
  };
};

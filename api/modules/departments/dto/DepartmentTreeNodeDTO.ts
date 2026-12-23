import type { DepartmentDTO, DepartmentLeadDTO } from "./DepartmentDTO";

export interface DepartmentTreeNodeDTO extends DepartmentDTO {
  directSubNodes: number;
  totalPeople: number;
  totalSubNodes: number;
  archivedAt?: string | null;
  archivedByName?: string | null;
  lead?: DepartmentLeadDTO | null;
  children?: DepartmentTreeNodeDTO[];
}

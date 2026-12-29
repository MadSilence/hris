import type { Department } from "./Department";
import type { DepartmentLead } from "./DepartmentLead";

export interface DepartmentTreeNode extends Department {
  totalPeople: number;
  lead: DepartmentLead | null;
  children: DepartmentTreeNode[];
}

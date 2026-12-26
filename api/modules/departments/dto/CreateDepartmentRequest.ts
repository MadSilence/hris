export interface CreateDepartmentRequest {
  name: string;
  parentId?: string | null;
  leadId?: string | null;
}

export interface UpdateDepartmentRequest {
  name?: string;
  parentId?: string | null;
  leadId?: string | null;
  /** The version the dialog was opened with. */
  version?: number;
}

export interface UpdateTimeOffPolicyEditRulesRequest {
  employeeCanEditOwnRequests: boolean;
  allowEditApprovedRequests: boolean;
  allowEditDuringActiveLeave: boolean;
  editRequiresReapproval: boolean;
  cancelRequiresApproval: boolean;
  managerCanEditTeamRequests: boolean;
}

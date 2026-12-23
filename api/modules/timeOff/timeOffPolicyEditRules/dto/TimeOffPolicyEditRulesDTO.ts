export interface TimeOffPolicyEditRulesDTO {
  policyId: string;

  employeeCanEditOwnRequests: boolean;
  allowEditApprovedRequests: boolean;
  allowEditDuringActiveLeave: boolean;
  editRequiresReapproval: boolean;
  cancelRequiresApproval: boolean;
  managerCanEditTeamRequests: boolean;
}

export interface TimeOffPolicyEditRulesDTO {
  policyId: string;

  employeeCanEditOwnRequests: boolean;
  allowEditApprovedRequests: boolean;
  allowEditDuringActiveLeave: boolean;
  editRequiresReapproval: boolean;
  managerCanEditTeamRequests: boolean;
}

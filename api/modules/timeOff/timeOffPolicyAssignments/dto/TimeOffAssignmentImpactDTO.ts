/** What assigning a policy to a set of people would produce: pairs it would accept but could not serve. */
export interface TimeOffAssignmentImpactDTO {
  selected: number;
  /** People whose approval chain resolves to nobody — a MANAGER step and no manager. */
  withoutApprover: AffectedPersonDTO[];
  /** People with no hire date, on a policy that renews on the hire anniversary. */
  withoutHireDate: AffectedPersonDTO[];
}

export interface AffectedPersonDTO {
  userId: string;
  firstName: string | null;
  lastName: string | null;
}

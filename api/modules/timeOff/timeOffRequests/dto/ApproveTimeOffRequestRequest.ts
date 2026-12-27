/** What the approver had in front of them. */
export interface ApproveTimeOffRequestRequest {
  /** The version they read; a request changed since is refused. */
  version?: number | null;
  /** They were told the balance does not cover it, and approve anyway. */
  acceptShortBalance?: boolean;
  /** They were told it goes against the policy, and approve anyway. */
  acceptRuleBreaks?: boolean;
}

/** Declining: an optional comment the person is shown. `rejectionReason` is the old name, still read. */
export interface RejectTimeOffRequestRequest {
  comment?: string;
  rejectionReason?: string;
  /** The version the reader saw: a request changed since is refused rather than declined unread. */
  version?: number | null;
}

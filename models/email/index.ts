/** One email the product sent a person — the log line, never the body. */
export interface EmailLine {
  id: string;
  kind: "AUTH" | "INVITATION" | "SECURITY" | "PREBOARDING" | "AUTOMATION" | "NOTIFICATION" | "DIGEST";
  templateKey: string;
  subject: string;
  status: "QUEUED" | "SENT" | "DELIVERED" | "FAILED" | "BOUNCED" | "COMPLAINED" | "SUPPRESSED" | "NOT_NEEDED";
  createdAt: string;
  sentAt: string | null;
  lastError: string | null;
}

/** The block on an address after bounces or a complaint. */
export interface EmailSuppression {
  reason: "HARD_BOUNCE" | "SOFT_BOUNCES" | "COMPLAINT" | "MANUAL";
  since: string;
}

/** A person's last emails, newest first, and the state of their address. */
export interface PersonEmails {
  address: string | null;
  suppression: EmailSuppression | null;
  emails: EmailLine[];
}

/** What an unsubscribe link is about, and whether it has acted. */
export interface UnsubscribeResult {
  categories: string[];
  /** Those this very call switched: what Undo gives back, never a category already off before. */
  changed: string[];
  done: boolean;
}

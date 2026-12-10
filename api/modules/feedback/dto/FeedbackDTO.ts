/** What a piece of feedback is. Mirrors `FeedbackKind` on the backend. */
export type FeedbackKind = "PROBLEM" | "IDEA" | "QUESTION" | "ASSISTANT_RATING";

/** One turn of an assistant conversation, sent only when the person ticked it. */
export type FeedbackConversationTurn = { role: "USER" | "ASSISTANT"; text: string };

/**
 * What travels with the message, listed to the person in the dialog before it is sent. The backend keeps only these
 * keys and bounds each one; the route is cut to its path there too. The last block belongs to an assistant rating.
 */
export type FeedbackContext = {
  route?: string;
  buildId?: string;
  browser?: string;
  viewport?: string;
  timeZone?: string;
  /** At most three: the error cards this tab showed last. */
  requestIds?: string[];
  errorCode?: string;
  rating?: "UP" | "DOWN";
  messageId?: string;
  helpSlugs?: string[];
  question?: string;
  answer?: string;
  conversation?: FeedbackConversationTurn[];
};

/** `POST /feedback`. The message may be empty only on an assistant rating. */
export type SendFeedbackRequest = {
  kind: FeedbackKind;
  message: string;
  context?: FeedbackContext;
};

export type FeedbackReceivedDTO = { id: string };

"use client";

import { InlineAlert } from "@/components/desact/alert";
import { isFallbackErrorMessage } from "@/lib/errors/errorMessages";

/**
 * A refusal shown inside the form it belongs to: the form stays open, what was typed is still there. (The sliding
 * card is for a failure whose context has closed.) `role="alert"` so a screen reader announces it.
 */
export const FormError: React.FC<{
  message?: string | null;
  /** Shown in small type under the message: a request id, or the code when nothing else explains it. */
  reference?: string | null;
  className?: string;
}> = ({ message, reference, className }) => {
  if (!message) return null;

  return (
    <InlineAlert tone="declined" className={className}>
      <p>{message}</p>
      {reference && <p className="font-mono text-hint opacity-70">{reference}</p>}
    </InlineAlert>
  );
};

/** The reference is worth the space only when the sentence says nothing specific, and then it is the code; the request id stays in the log. */
export const referenceFor = (message?: string | null, _requestId?: string, code?: string) =>
  isFallbackErrorMessage(message) ? code : undefined;

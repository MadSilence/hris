import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { FeedbackReceivedDTO, SendFeedbackRequest } from "@/api/modules/feedback/dto";

/** Drops a query string or fragment; the backend does the same, this only keeps them off the wire. */
const pathOnly = (route: string): string => route.split(/[?#]/, 1)[0];

/**
 * The seam for feedback to the vendor. The backend decides what is kept of the context and how much a person may send
 * in a day; this only keeps a query string — which can name a person — from leaving the browser's server.
 */
export class HrisApiFeedbackService {
  send = (request: SendFeedbackRequest): Promise<FeedbackReceivedDTO> => {
    const body =
      request.context?.route === undefined
        ? request
        : { ...request, context: { ...request.context, route: pathOnly(request.context.route) } };
    return hrisApiClient.post<FeedbackReceivedDTO>("/feedback", body as unknown as Record<string, unknown>);
  };
}

export const hrisApiFeedbackService = new HrisApiFeedbackService();

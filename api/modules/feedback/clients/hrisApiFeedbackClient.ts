import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { FeedbackReceivedDTO, SendFeedbackRequest } from "@/api/modules/feedback/dto";

/** The feedback endpoint's URL. No logic. */
export class HrisApiFeedbackClient {
  send = (body: SendFeedbackRequest) =>
    hrisApiClient.post<FeedbackReceivedDTO>("/feedback", body as unknown as Record<string, unknown>);
}

export const hrisApiFeedbackClient = new HrisApiFeedbackClient();

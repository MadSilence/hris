import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type {
  CreateSendingRequest,
  DocumentSendingDTO,
  SendingAudience,
  SendingAudiencePreview,
  SendingFieldState,
  SendingListQuery,
  SendingNotDelivered,
  SendingPeoplePage,
  SendingPeopleQuery,
  SendingPersonRow,
  SendingValues,
} from "../dto";

const ROOT = "/documents/sendings";

const query = (params: Record<string, string | number | string[] | undefined>): string => {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue;
    if (Array.isArray(value)) value.forEach((one) => q.append(key, one));
    else q.set(key, String(value));
  }
  const text = q.toString();
  return text ? `?${text}` : "";
};

/** One document for many people: URLs and DTOs only. */
export class HrisApiDocumentSendingsClient {
  audience(audience: SendingAudience) {
    return hrisApiClient.post<SendingAudiencePreview>(`${ROOT}/audience`, { audience });
  }
  create(body: CreateSendingRequest) {
    return hrisApiClient.post<DocumentSendingDTO>(ROOT, body);
  }
  list(q: SendingListQuery) {
    return hrisApiClient.get<DocumentSendingDTO[]>(`${ROOT}${query(q)}`);
  }
  notDelivered() {
    return hrisApiClient.get<SendingNotDelivered[]>(`${ROOT}/not-delivered`);
  }
  one(id: string) {
    return hrisApiClient.get<DocumentSendingDTO>(`${ROOT}/${id}`);
  }
  people(id: string, q: SendingPeopleQuery) {
    return hrisApiClient.get<SendingPeoplePage>(`${ROOT}/${id}/people${query(q)}`);
  }
  fields(id: string, recipientId: string) {
    return hrisApiClient.get<SendingFieldState[]>(`${ROOT}/${id}/people/${recipientId}/fields`);
  }
  retry(id: string, recipientId: string, values: SendingValues) {
    return hrisApiClient.post<SendingPersonRow>(`${ROOT}/${id}/people/${recipientId}/retry`, { values });
  }
  retryAll(id: string) {
    return hrisApiClient.post<DocumentSendingDTO>(`${ROOT}/${id}/retry`);
  }
  remind(id: string, userIds: string[] | null) {
    return hrisApiClient.post<{ count: number }>(`${ROOT}/${id}/remind`, { userIds });
  }
  cancel(id: string, reason: string | null) {
    return hrisApiClient.post<DocumentSendingDTO>(`${ROOT}/${id}/cancel`, { reason });
  }
  dismiss(id: string) {
    return hrisApiClient.postNoContent(`${ROOT}/${id}/dismiss`);
  }
  /** The template made for one person, as the PDF they would get. */
  preview(templateId: string, userId: string): Promise<Response> {
    return hrisApiClient.postForBinary(`/documents/templates/${templateId}/preview`, { userId }, "application/pdf");
  }
}

export const hrisApiDocumentSendingsClient = new HrisApiDocumentSendingsClient();

import { resolveBackendAssetUrl } from "@/api/modules/users/mappers/userMapper/resolveBackendAssetUrl";
import { hrisApiDocumentSendingsClient as client } from "../clients";
import type {
  CreateSendingRequest,
  DocumentSendingDTO,
  SendingAudience,
  SendingListQuery,
  SendingPeopleQuery,
  SendingPersonRef,
  SendingValues,
} from "../dto";

/** The backend sends a photo as its own path; the browser needs a URL it can load. */
const withPhoto = <P extends SendingPersonRef | null>(person: P): P =>
  person ? { ...person, avatarUrl: resolveBackendAssetUrl(person.avatarUrl) ?? null } : person;
const whole = (sending: DocumentSendingDTO): DocumentSendingDTO => ({ ...sending, person: withPhoto(sending.person) });

/** The seam for documents sent to many people: every transport comes through here. */
export class HrisApiDocumentSendingsService {
  audience = async (audience: SendingAudience) => {
    const preview = await client.audience(audience);
    return { ...preview, people: preview.people.map(withPhoto) };
  };
  create = async (body: CreateSendingRequest) => whole(await client.create(body));
  list = async (q: SendingListQuery) => (await client.list(q)).map(whole);
  notDelivered = () => client.notDelivered();
  one = async (id: string) => whole(await client.one(id));
  people = async (id: string, q: SendingPeopleQuery) => {
    const page = await client.people(id, q);
    return { ...page, rows: page.rows.map((row) => ({ ...row, person: withPhoto(row.person) })) };
  };
  fields = (id: string, recipientId: string) => client.fields(id, recipientId);
  retry = async (id: string, recipientId: string, values: SendingValues) => {
    const row = await client.retry(id, recipientId, values);
    return { ...row, person: withPhoto(row.person) };
  };
  retryAll = async (id: string) => whole(await client.retryAll(id));
  remind = (id: string, userIds: string[] | null) => client.remind(id, userIds);
  cancel = async (id: string, reason: string | null) => whole(await client.cancel(id, reason));
  dismiss = (id: string) => client.dismiss(id);
  preview = (templateId: string, userId: string) => client.preview(templateId, userId);
}

export const hrisApiDocumentSendingsService = new HrisApiDocumentSendingsService();

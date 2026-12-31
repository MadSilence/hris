import { hrisApiSigningClient } from "../clients";
import { resolveBackendAssetUrl } from "@/api/modules/users/mappers/userMapper/resolveBackendAssetUrl";
import type {
  EnvelopeDTO,
  DocumentRequestPayload,
  FillInValues,
  NoteFieldsPayload,
  SectionDocumentsQuery,
  SectionFilterQuery,
  SendForSignatureRequest,
  SignatureSubmission,
} from "../dto";

/** A signer's photo as a URL the browser can load — the backend sends its own path. */
const withPhotos = (envelope: EnvelopeDTO): EnvelopeDTO => ({
  ...envelope,
  signers: envelope.signers.map((s) => ({ ...s, avatarUrl: resolveBackendAssetUrl(s.avatarUrl) })),
});
const allWithPhotos = async (envelopes: Promise<EnvelopeDTO[]>) => (await envelopes).map(withPhotos);
/** The same for a row of the Documents section that names a person. */
const photo = (url?: string | null) => resolveBackendAssetUrl(url);
const oneWithPhotos = async (envelope: Promise<EnvelopeDTO>) => withPhotos(await envelope);

/**
 * The seam for signing and the Documents section: every transport — a route handler, a server action, a server
 * component — comes through here.
 */
export class HrisApiSigningService {
  send = (body: SendForSignatureRequest) => oneWithPhotos(hrisApiSigningClient.send(body));
  forPerson = (userId: string) => allWithPhotos(hrisApiSigningClient.forPerson(userId));
  cancel = (id: string, reason: string | null) => oneWithPhotos(hrisApiSigningClient.cancel(id, reason));
  history = (documentId: string) => hrisApiSigningClient.history(documentId);

  toSign = () => allWithPhotos(hrisApiSigningClient.toSign());
  forSigner = (id: string) => oneWithPhotos(hrisApiSigningClient.forSigner(id));
  pdf = (id: string) => hrisApiSigningClient.pdf(id);
  sendCode = (id: string, browserToken: string) => hrisApiSigningClient.sendCode(id, browserToken);
  checkCode = (id: string, code: string, browserToken: string) => hrisApiSigningClient.checkCode(id, code, browserToken);
  sign = (id: string, body: SignatureSubmission) => oneWithPhotos(hrisApiSigningClient.sign(id, body));
  checkFillIns = (id: string, values: FillInValues) => hrisApiSigningClient.checkFillIns(id, values);
  decline = (id: string, reason: string) => oneWithPhotos(hrisApiSigningClient.decline(id, reason));
  drawingLink = (id: string) => hrisApiSigningClient.drawingLink(id);
  drawing = (id: string) => hrisApiSigningClient.drawing(id);

  guestView = (token: string) => hrisApiSigningClient.guestView(token);
  guestPdf = (token: string) => hrisApiSigningClient.guestPdf(token);
  guestCopy = (token: string) => hrisApiSigningClient.guestCopy(token);
  guestCode = (token: string, browserToken: string) => hrisApiSigningClient.guestCode(token, browserToken);
  guestCheckCode = (token: string, code: string, browserToken: string) =>
    hrisApiSigningClient.guestCheckCode(token, code, browserToken);
  guestSign = (token: string, body: SignatureSubmission) => hrisApiSigningClient.guestSign(token, body);
  guestCheckFillIns = (token: string, values: FillInValues) => hrisApiSigningClient.guestCheckFillIns(token, values);
  guestDecline = (token: string, reason: string) => hrisApiSigningClient.guestDecline(token, reason);
  guestDrawingLink = (token: string) => hrisApiSigningClient.guestDrawingLink(token);
  guestDrawing = (token: string) => hrisApiSigningClient.guestDrawing(token);

  joinerView = (token: string, taskId: string) => hrisApiSigningClient.joinerView(token, taskId);
  joinerPdf = (token: string, taskId: string) => hrisApiSigningClient.joinerPdf(token, taskId);
  joinerCode = (token: string, taskId: string, browserToken: string) =>
    hrisApiSigningClient.joinerCode(token, taskId, browserToken);
  joinerCheckCode = (token: string, taskId: string, code: string, browserToken: string) =>
    hrisApiSigningClient.joinerCheckCode(token, taskId, code, browserToken);
  joinerSign = (token: string, taskId: string, body: SignatureSubmission) =>
    hrisApiSigningClient.joinerSign(token, taskId, body);
  joinerCheckFillIns = (token: string, taskId: string, values: FillInValues) =>
    hrisApiSigningClient.joinerCheckFillIns(token, taskId, values);
  joinerDrawingLink = (token: string, taskId: string) => hrisApiSigningClient.joinerDrawingLink(token, taskId);
  joinerDrawing = (token: string, taskId: string) => hrisApiSigningClient.joinerDrawing(token, taskId);

  drawOpen = (token: string) => hrisApiSigningClient.drawOpen(token);
  drawUpload = (token: string, drawing: string) => hrisApiSigningClient.drawUpload(token, drawing);

  sectionDocuments = async (q: SectionDocumentsQuery) => {
    const page = await hrisApiSigningClient.sectionDocuments(q);
    return { ...page, rows: page.rows.map((r) => ({ ...r, personAvatarUrl: photo(r.personAvatarUrl) })) };
  };
  sectionSignings = async (q: SectionFilterQuery) =>
    (await hrisApiSigningClient.sectionSignings(q)).map((r) => ({
      ...r,
      envelope: withPhotos(r.envelope),
      personAvatarUrl: photo(r.personAvatarUrl),
    }));
  sectionRequests = async (q: SectionFilterQuery = {}) =>
    (await hrisApiSigningClient.sectionRequests(q)).map((r) => ({
      ...r,
      personAvatarUrl: photo(r.personAvatarUrl),
      uploaderAvatarUrl: photo(r.uploaderAvatarUrl),
      askedByAvatarUrl: photo(r.askedByAvatarUrl),
    }));
  sectionExpiring = async (q: SectionFilterQuery = {}) =>
    (await hrisApiSigningClient.sectionExpiring(q)).map((r) => ({ ...r, personAvatarUrl: photo(r.personAvatarUrl) }));
  sectionTrash = async (q: { q?: string } = {}) => {
    const trash = await hrisApiSigningClient.sectionTrash(q);
    return { ...trash, rows: trash.rows.map((r) => ({ ...r, personAvatarUrl: photo(r.personAvatarUrl) ?? null })) };
  };
  sectionCounts = (q: SectionFilterQuery = {}) => hrisApiSigningClient.sectionCounts(q);
  sectionFacets = async (q: Pick<SectionFilterQuery, "personIds" | "categoryIds"> = {}) => {
    const facets = await hrisApiSigningClient.sectionFacets(q);
    return { ...facets, people: facets.people.map((p) => (p.avatarUrl ? { ...p, avatarUrl: photo(p.avatarUrl) } : p)) };
  };

  updateDetails = (documentId: string, body: { expiresOn?: string | null; clearExpiresOn?: boolean; description?: string | null }) =>
    hrisApiSigningClient.updateDetails(documentId, body);
  request = (body: DocumentRequestPayload) => hrisApiSigningClient.request(body);
  noteFields = (body: NoteFieldsPayload) => hrisApiSigningClient.noteFields(body);
  uploadForRequest = (taskId: string, file: File, expiresOn: string | null) =>
    hrisApiSigningClient.uploadForRequest(taskId, file, expiresOn);
}

export const hrisApiSigningService = new HrisApiSigningService();

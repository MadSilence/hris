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
  SigningParty,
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

/** Each signer has an address of their own on the server: the envelope's, the link's, the joiner's task. */
const forParty = <T>(
  party: SigningParty,
  call: {
    member: (envelopeId: string) => Promise<T>;
    guest: (token: string) => Promise<T>;
    joiner: (token: string, taskId: string) => Promise<T>;
  },
): Promise<T> => {
  if (party.kind === "member") return call.member(party.envelopeId);
  if (party.kind === "guest") return call.guest(party.token);
  return call.joiner(party.token, party.taskId);
};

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

  guestView = (token: string) => hrisApiSigningClient.guestView(token);
  guestCopy = (token: string) => hrisApiSigningClient.guestCopy(token);
  joinerView = (token: string, taskId: string) => hrisApiSigningClient.joinerView(token, taskId);

  // ── the signer's own calls, whoever signs ──
  pdf = (party: SigningParty) =>
    forParty(party, {
      member: (id) => hrisApiSigningClient.pdf(id),
      guest: (token) => hrisApiSigningClient.guestPdf(token),
      joiner: (token, taskId) => hrisApiSigningClient.joinerPdf(token, taskId),
    });
  sendCode = (party: SigningParty, browserToken: string) =>
    forParty(party, {
      member: (id) => hrisApiSigningClient.sendCode(id, browserToken),
      guest: (token) => hrisApiSigningClient.guestCode(token, browserToken),
      joiner: (token, taskId) => hrisApiSigningClient.joinerCode(token, taskId, browserToken),
    });
  checkCode = (party: SigningParty, code: string, browserToken: string) =>
    forParty(party, {
      member: (id) => hrisApiSigningClient.checkCode(id, code, browserToken),
      guest: (token) => hrisApiSigningClient.guestCheckCode(token, code, browserToken),
      joiner: (token, taskId) => hrisApiSigningClient.joinerCheckCode(token, taskId, code, browserToken),
    });
  checkFillIns = (party: SigningParty, values: FillInValues) =>
    forParty(party, {
      member: (id) => hrisApiSigningClient.checkFillIns(id, values),
      guest: (token) => hrisApiSigningClient.guestCheckFillIns(token, values),
      joiner: (token, taskId) => hrisApiSigningClient.joinerCheckFillIns(token, taskId, values),
    });
  sign = (party: SigningParty, body: SignatureSubmission) =>
    forParty<unknown>(party, {
      member: (id) => hrisApiSigningClient.sign(id, body),
      guest: (token) => hrisApiSigningClient.guestSign(token, body),
      joiner: (token, taskId) => hrisApiSigningClient.joinerSign(token, taskId, body),
    });
  drawingLink = (party: SigningParty) =>
    forParty(party, {
      member: (id) => hrisApiSigningClient.drawingLink(id),
      guest: (token) => hrisApiSigningClient.guestDrawingLink(token),
      joiner: (token, taskId) => hrisApiSigningClient.joinerDrawingLink(token, taskId),
    });
  drawing = (party: SigningParty) =>
    forParty(party, {
      member: (id) => hrisApiSigningClient.drawing(id),
      guest: (token) => hrisApiSigningClient.guestDrawing(token),
      joiner: (token, taskId) => hrisApiSigningClient.joinerDrawing(token, taskId),
    });
  /** A joiner declines through their HR, never from their link page. */
  decline = (party: Exclude<SigningParty, { kind: "joiner" }>, reason: string) =>
    party.kind === "member" ? hrisApiSigningClient.decline(party.envelopeId, reason) : hrisApiSigningClient.guestDecline(party.token, reason);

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

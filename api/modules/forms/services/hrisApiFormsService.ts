import { hrisApiFormsClient } from "@/api/modules/forms/clients";
import { resolveBackendAssetUrl } from "@/api/modules/users/mappers/userMapper/resolveBackendAssetUrl";
import type {
  AllAnswers,
  Answers,
  AnswerSample,
  AnswersSummary,
  AudiencePreview,
  FileAnswer,
  FormAudience,
  FormPerson,
  FormWrite,
  PersonAnswers,
  SendingPerson,
  SendingRow,
  SendRequest,
  SendResult,
} from "@/models/forms";

/** Every avatar as a page writes it: the backend's `/uploads/…` path, relative. */
const person = (p: FormPerson | null): FormPerson | null => (p ? { ...p, avatarUrl: resolveBackendAssetUrl(p.avatarUrl) } : null);
const row = (r: SendingRow): SendingRow => ({ ...r, person: person(r.person) });
const sample = (s: AnswerSample): AnswerSample => ({ ...s, person: person(s.person) });

/**
 * The seam for Forms: every transport calls this. Nothing is filtered here — who sends, who reads which answers and who
 * may fill in a form is Java's answer (`FormAccess`, `FormAnswerService`).
 */
export class HrisApiFormsService {
  list = (archived = false) => hrisApiFormsClient.list(archived);
  get = (id: string) => hrisApiFormsClient.get(id);
  linkView = (token: string) => hrisApiFormsClient.linkView(token);
  linkSubmit = (token: string, answers: Answers) => hrisApiFormsClient.linkSubmit(token, answers);
  linkFile = async (token: string, file: File): Promise<FileAnswer> => {
    const f = await hrisApiFormsClient.linkFile(token, file);
    return { fileId: f.id, name: f.name, size: f.size };
  };
  create = (write: FormWrite) => hrisApiFormsClient.create(write);
  update = (id: string, write: FormWrite) => hrisApiFormsClient.update(id, write);
  duplicate = (id: string) => hrisApiFormsClient.duplicate(id);
  copyFor = (id: string, usedBy: string) => hrisApiFormsClient.copyFor(id, usedBy);
  remove = (id: string) => hrisApiFormsClient.remove(id);
  archive = (id: string) => hrisApiFormsClient.archive(id);
  unarchive = (id: string) => hrisApiFormsClient.unarchive(id);
  profileFields = () => hrisApiFormsClient.profileFields();
  audience = async (to: FormAudience): Promise<AudiencePreview> => {
    const preview = await hrisApiFormsClient.audience(to);
    return { ...preview, people: preview.people.map((p) => person(p) as FormPerson) };
  };
  send = async (id: string, req: SendRequest): Promise<SendResult> => {
    const result = await hrisApiFormsClient.send(id, req);
    return { ...result, only: person(result.only) };
  };
  file = (fileId: string, sendingId: string | null) => hrisApiFormsClient.file(fileId, sendingId);

  sendings = async (): Promise<SendingRow[]> => (await hrisApiFormsClient.sendings()).map(row);
  sending = async (id: string) => {
    const s = await hrisApiFormsClient.sending(id);
    return { ...s, row: row(s.row) };
  };
  close = (id: string) => hrisApiFormsClient.close(id);
  reopen = (id: string, dueOn: string | null) => hrisApiFormsClient.reopen(id, dueOn);
  moveDue = (id: string, dueOn: string) => hrisApiFormsClient.moveDue(id, dueOn);
  remind = (id: string, userIds: string[] | null) => hrisApiFormsClient.remind(id, userIds);
  summary = async (id: string): Promise<AnswersSummary> => {
    const s = await hrisApiFormsClient.summary(id);
    return { ...s, questions: s.questions.map((q) => ({ ...q, samples: q.samples ? q.samples.map(sample) : null })) };
  };
  people = async (id: string): Promise<SendingPerson[]> =>
    (await hrisApiFormsClient.people(id)).map((p) => ({ ...p, person: person(p.person) }));
  personAnswers = async (id: string, recipientId: string): Promise<PersonAnswers> => {
    const a = await hrisApiFormsClient.personAnswers(id, recipientId);
    return { ...a, person: person(a.person) };
  };
  questionAnswers = async (id: string, questionId: string): Promise<AllAnswers> => {
    const a = await hrisApiFormsClient.questionAnswers(id, questionId);
    return { ...a, answers: a.answers.map(sample) };
  };
  export = (id: string, format: string) => hrisApiFormsClient.export(id, format);

  fill = (recipientId: string) => hrisApiFormsClient.fill(recipientId);
  draft = (recipientId: string, answers: Answers) => hrisApiFormsClient.draft(recipientId, answers);
  submit = (recipientId: string, answers: Answers) => hrisApiFormsClient.submit(recipientId, answers);
  forPerson = (userId: string) => hrisApiFormsClient.forPerson(userId);
  profileAnswers = async (recipientId: string): Promise<PersonAnswers> => {
    const a = await hrisApiFormsClient.profileAnswers(recipientId);
    return { ...a, person: person(a.person) };
  };
}

export const hrisApiFormsService = new HrisApiFormsService();

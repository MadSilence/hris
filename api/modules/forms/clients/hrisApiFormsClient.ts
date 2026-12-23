import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type {
  AllAnswers,
  Answers,
  AnswersSummary,
  AudiencePreview,
  FillForm,
  Form,
  FormAudience,
  FormLinkView,
  FormSummary,
  FormWrite,
  PersonAnswers,
  ProfileField,
  ProfileForm,
  RemindResult,
  Sending,
  SendingPerson,
  SendingRow,
  SendRequest,
  SendResult,
} from "@/models/forms";

const body = <T extends object>(value: T): Record<string, unknown> => value as unknown as Record<string, unknown>;

/** The Forms backend URLs (`/forms/**`), one method per endpoint. No logic. */
export class HrisApiFormsClient {
  list = (archived = false) => hrisApiClient.get<FormSummary[]>(archived ? "/forms?archived=true" : "/forms");
  get = (id: string) => hrisApiClient.get<Form>(`/forms/${id}`);
  create = (write: FormWrite) => hrisApiClient.post<Form>("/forms", body(write));
  update = (id: string, write: FormWrite) => hrisApiClient.put<Form, FormWrite>(`/forms/${id}`, write);
  duplicate = (id: string) => hrisApiClient.post<Form>(`/forms/${id}/duplicate`);
  copyFor = (id: string, usedBy: string) => hrisApiClient.post<Form>(`/forms/${id}/copy-for`, body({ usedBy }));
  remove = (id: string) => hrisApiClient.post<void>(`/forms/${id}/delete`);
  archive = (id: string) => hrisApiClient.post<Form>(`/forms/${id}/archive`);
  unarchive = (id: string) => hrisApiClient.post<Form>(`/forms/${id}/unarchive`);
  profileFields = () => hrisApiClient.get<ProfileField[]>("/forms/profile-fields");
  audience = (to: FormAudience) => hrisApiClient.post<AudiencePreview>("/forms/audience", body(to));
  send = (id: string, req: SendRequest) => hrisApiClient.post<SendResult>(`/forms/${id}/send`, body(req));
  file = (fileId: string, sendingId: string | null): Promise<Response> =>
    hrisApiClient.fetch(`/forms/files/${fileId}${sendingId ? `?sending=${encodeURIComponent(sendingId)}` : ""}`, "*/*");

  sendings = () => hrisApiClient.get<SendingRow[]>("/forms/sendings");
  sending = (id: string) => hrisApiClient.get<Sending>(`/forms/sendings/${id}`);
  close = (id: string) => hrisApiClient.post<void>(`/forms/sendings/${id}/close`);
  reopen = (id: string, dueOn: string | null) =>
    hrisApiClient.post<void>(`/forms/sendings/${id}/reopen`, dueOn ? { dueOn } : undefined);
  moveDue = (id: string, dueOn: string) => hrisApiClient.put<void>(`/forms/sendings/${id}/due`, { dueOn });
  remind = (id: string, userIds: string[] | null) =>
    hrisApiClient.post<RemindResult>(`/forms/sendings/${id}/remind`, userIds ? { userIds } : undefined);
  summary = (id: string) => hrisApiClient.get<AnswersSummary>(`/forms/sendings/${id}/summary`);
  people = (id: string) => hrisApiClient.get<SendingPerson[]>(`/forms/sendings/${id}/people`);
  personAnswers = (id: string, recipientId: string) =>
    hrisApiClient.get<PersonAnswers>(`/forms/sendings/${id}/people/${recipientId}`);
  questionAnswers = (id: string, questionId: string) =>
    hrisApiClient.get<AllAnswers>(`/forms/sendings/${id}/questions/${questionId}`);
  export = (id: string, format: string): Promise<Response> =>
    hrisApiClient.fetch(`/forms/sendings/${id}/export?format=${encodeURIComponent(format)}`, "*/*");

  fill = (recipientId: string) => hrisApiClient.get<FillForm>(`/forms/answer/${recipientId}`);
  draft = (recipientId: string, answers: Answers) =>
    hrisApiClient.put<void, { answers: Answers }>(`/forms/answer/${recipientId}/draft`, { answers });
  submit = (recipientId: string, answers: Answers) =>
    hrisApiClient.post<void>(`/forms/answer/${recipientId}/submit`, { answers });

  // A form's personal link — no session; the token is the credential and travels in the body.
  linkView = (token: string) => hrisApiClient.post<FormLinkView>("/public/form-link/view", { token });
  linkSubmit = (token: string, answers: Answers) => hrisApiClient.post<void>("/public/form-link/submit", { token, answers });
  linkFile = (token: string, file: File) => {
    const form = new FormData();
    form.append("token", token);
    form.append("file", file);
    return hrisApiClient.postForm<{ id: string; name: string; size: number }>("/public/form-link/files", form);
  };

  forPerson = (userId: string) => hrisApiClient.get<ProfileForm[]>(`/forms/people/${userId}`);
  profileAnswers = (recipientId: string) => hrisApiClient.get<PersonAnswers>(`/forms/people/answers/${recipientId}`);
}

export const hrisApiFormsClient = new HrisApiFormsClient();

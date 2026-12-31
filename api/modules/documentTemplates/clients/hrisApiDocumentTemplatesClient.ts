import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { DocumentDTO } from "@/api/modules/documents/dto";
import type { RestoreConsequences } from "@/models/archive";
import type {
  DocumentTemplate,
  TemplateCreate,
  TemplateDraft,
  TemplateField,
  TemplateImpact,
  TemplateImport,
  TemplatePatch,
  TemplateReadiness,
  TemplateSigner,
  TemplateVersion,
  TypedValues,
} from "@/models/documentTemplates";

const BASE = "/documents/templates";
const body = <T extends object>(value: T): Record<string, unknown> => value as unknown as Record<string, unknown>;
const one = (id: string) => `${BASE}/${encodeURIComponent(id)}`;
const query = (params: Record<string, string | null>) => {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) q.set(k, v);
  const s = q.toString();
  return s ? `?${s}` : "";
};

/** The document templates' URLs, one method per endpoint. No logic. */
export class HrisApiDocumentTemplatesClient {
  list = (archived: boolean) => hrisApiClient.get<DocumentTemplate[]>(archived ? `${BASE}?archived=true` : BASE);
  get = (id: string) => hrisApiClient.get<DocumentTemplate>(one(id));
  fields = (userId: string) => hrisApiClient.get<TemplateField[]>(`${BASE}/fields${query({ userId })}`);
  versions = (id: string) => hrisApiClient.get<TemplateVersion[]>(`${one(id)}/versions`);
  changes = (id: string, from: string, to: string) => hrisApiClient.get<string[]>(`${one(id)}/changes${query({ from, to })}`);
  readiness = (id: string, userId: string) => hrisApiClient.get<TemplateReadiness>(`${one(id)}/readiness${query({ userId })}`);
  archiveImpact = (id: string) => hrisApiClient.get<TemplateImpact>(`${one(id)}/archive-impact`);
  restoreImpact = (id: string) => hrisApiClient.get<RestoreConsequences>(`${one(id)}/restore-impact`);

  export = (id: string, version: string | null): Promise<Response> => hrisApiClient.fetch(`${one(id)}/export${query({ version })}`, "*/*");
  preview = (id: string, userId: string | null, version: string | null): Promise<Response> =>
    hrisApiClient.fetch(`${one(id)}/preview${query({ userId, version })}`, "application/pdf");
  previewForPerson = (id: string, userId: string, values: TypedValues): Promise<Response> =>
    hrisApiClient.postForBinary(`${one(id)}/preview`, { userId, values }, "application/pdf");

  create = (write: TemplateCreate) => hrisApiClient.post<{ id: string }>(`${BASE}/create`, body(write));
  saveDraft = (id: string, draft: TemplateDraft) => hrisApiClient.put<DocumentTemplate, TemplateDraft>(`${one(id)}/draft`, draft);
  update = (id: string, patch: TemplatePatch) => hrisApiClient.patch<DocumentTemplate>(one(id), body(patch));
  publish = (id: string, note: string | null) => hrisApiClient.post<DocumentTemplate>(`${one(id)}/publish`, { note });
  restore = (id: string, version: number) => hrisApiClient.post<DocumentTemplate>(`${one(id)}/versions/${version}/restore`);
  duplicate = (id: string) => hrisApiClient.post<DocumentTemplate>(`${one(id)}/duplicate`);
  unarchive = (id: string) => hrisApiClient.post<DocumentTemplate>(`${one(id)}/unarchive`);
  remove = (id: string) => hrisApiClient.post<void>(`${one(id)}/delete`);
  imports = () => hrisApiClient.get<TemplateImport[]>(`${BASE}/imports`);
  importGoogle = (link: string) => hrisApiClient.post<TemplateImport>(`${BASE}/imports/google`, { link });
  retryImport = (id: string) => hrisApiClient.post<TemplateImport>(`${BASE}/imports/${encodeURIComponent(id)}/retry`);
  dismissImport = (id: string) => hrisApiClient.post<void>(`${BASE}/imports/${encodeURIComponent(id)}/dismiss`);

  beginWriting = (name: string) => hrisApiClient.post<DocumentTemplate>(`${BASE}/writing`, { name });
  saveWriting = (id: string, text: string) => hrisApiClient.put<void, { body: string }>(`${one(id)}/writing`, { body: text });
  finishWriting = (id: string, write: { body: string; name: string; signers: TemplateSigner[] }) =>
    hrisApiClient.post<DocumentTemplate>(`${one(id)}/writing/finish`, write);
  failWriting = (id: string) => hrisApiClient.post<void>(`${one(id)}/writing/fail`);

  generate = (id: string, userId: string, values: TypedValues) =>
    hrisApiClient.post<DocumentDTO>(`${one(id)}/generate`, { userId, values });
}

export const hrisApiDocumentTemplatesClient = new HrisApiDocumentTemplatesClient();

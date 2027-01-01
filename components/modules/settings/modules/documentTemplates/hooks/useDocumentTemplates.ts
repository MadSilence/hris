"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { savingKeys } from "@/lib/editorRead";
import { NotFoundError } from "@/lib/errors/exceptions";
import { savesArrived } from "@/lib/feedback/savesOnTheirWay";
import { isTemplateInUse, type DocumentTemplate, type TemplateField, type TemplateImpact, type TemplateImport, type TemplateReadiness, type TemplateVersion } from "@/models/documentTemplates";

const ROOT = "DOCUMENT_TEMPLATES";

const IMPORT_POLL_MS = 2000;
const WRITING_POLL_MS = 1500;

export const documentTemplateKeys = {
  root: [ROOT] as const,
  list: [ROOT, "LIST"] as const,
  imports: [ROOT, "IMPORTS"] as const,
  archived: [ROOT, "ARCHIVED"] as const,
  one: (id: string) => [ROOT, "ONE", id] as const,
  versions: (id: string) => [ROOT, "ONE", id, "VERSIONS"] as const,
  changes: (id: string, from: number, stamp: string | null) => [ROOT, "ONE", id, "CHANGES", from, stamp] as const,
  impact: (id: string) => [ROOT, "ONE", id, "IMPACT"] as const,
  fields: (userId: string) => [ROOT, "FIELDS", userId] as const,
  readiness: (id: string, userId: string) => [ROOT, "ONE", id, "READINESS", userId] as const,
};

export const useDocumentTemplates = (archived = false, enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<DocumentTemplate[]>({
    queryKey: archived ? documentTemplateKeys.archived : documentTemplateKeys.list,
    queryFn: () => internalApiClient.get<DocumentTemplate[]>(`/documents/templates${archived ? "?archived=true" : ""}`),
    enabled,
    // A text being written becomes an ordinary draft without anybody here doing it.
    refetchInterval: (query) => (!archived && query.state.data?.some((t) => t.writing) ? WRITING_POLL_MS * 2 : false),
  });
};

/** The documents being read and those that could not be; one that is read is a template and leaves this list. */
export const useTemplateImports = () => {
  const { internalApiClient } = useAppDataContext();
  const queryClient = useQueryClient();
  const query = useQuery<TemplateImport[]>({
    queryKey: documentTemplateKeys.imports,
    queryFn: () => internalApiClient.get<TemplateImport[]>("/documents/templates/imports"),
    refetchInterval: (q) => (q.state.data?.some((i) => i.status === "READING") ? IMPORT_POLL_MS : false),
  });
  const reading = useRef<string[]>([]);
  const { data } = query;
  useEffect(() => {
    if (!data) return;
    const now = data.filter((i) => i.status === "READING").map((i) => i.id);
    if (reading.current.some((id) => !now.includes(id))) void queryClient.invalidateQueries({ queryKey: documentTemplateKeys.list });
    reading.current = now;
  }, [data, queryClient]);
  return query;
};

/** What a document can be made from: published and not archived, by name. */
export const usePublishedTemplates = (enabled: boolean): DocumentTemplate[] => {
  const { data } = useDocumentTemplates(false, enabled);
  return useMemo(() => (data ?? []).filter(isTemplateInUse), [data]);
};

/** One template; null asks for none. */
export const useDocumentTemplate = (id: string | null) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<DocumentTemplate>({
    queryKey: documentTemplateKeys.one(id ?? ""),
    queryFn: async () => {
      // The editor just left may still be sending its last words.
      if (id) await savesArrived(savingKeys.documentTemplate(id));
      return internalApiClient.get<DocumentTemplate>(`/documents/templates/${id}`);
    },
    enabled: id !== null,
    retry: false,
    // The editor holds what is typed; a refetch under it would undo a keystroke.
    refetchOnWindowFocus: false,
    // Until noddo AI is done; gone means it did not work out.
    refetchInterval: (query) => (query.state.data?.writing && !(query.state.error instanceof NotFoundError) ? WRITING_POLL_MS : false),
  });
};

export const useTemplateVersions = (id: string, enabled: boolean) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<TemplateVersion[]>({
    queryKey: documentTemplateKeys.versions(id),
    queryFn: () => internalApiClient.get<TemplateVersion[]>(`/documents/templates/${id}/versions`),
    enabled,
  });
};

/** The blocks of a version that differ from the draft saved at `stamp`. */
export const useTemplateChanges = (id: string, version: number | null, stamp: string | null) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<string[]>({
    queryKey: documentTemplateKeys.changes(id, version ?? 0, stamp),
    queryFn: () => internalApiClient.get<string[]>(`/documents/templates/${id}/changes?from=0&to=${version}`),
    enabled: version !== null,
  });
};

export const useTemplateImpact = (id: string, enabled: boolean) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<TemplateImpact>({
    queryKey: documentTemplateKeys.impact(id),
    queryFn: () => internalApiClient.get<TemplateImpact>(`/documents/templates/${id}/archive-impact`),
    enabled,
    staleTime: 0,
  });
};

/** What a text may use, with this person's values as samples. */
export const useTemplateFields = (userId: string | null) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<TemplateField[]>({
    queryKey: documentTemplateKeys.fields(userId ?? ""),
    queryFn: () => internalApiClient.get<TemplateField[]>(`/documents/templates/fields?userId=${userId}`),
    enabled: Boolean(userId),
    staleTime: 60_000,
  });
};

/** The published text for one person, with their values as the reader sees them. */
export const useTemplateReadiness = (id: string | null, userId: string) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<TemplateReadiness>({
    queryKey: documentTemplateKeys.readiness(id ?? "", userId),
    queryFn: () => internalApiClient.get<TemplateReadiness>(`/documents/templates/${id}/readiness?userId=${userId}`),
    enabled: id !== null,
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
};

export const useInvalidateTemplates = () => {
  const queryClient = useQueryClient();
  return useCallback(() => queryClient.invalidateQueries({ queryKey: documentTemplateKeys.root }), [queryClient]);
};

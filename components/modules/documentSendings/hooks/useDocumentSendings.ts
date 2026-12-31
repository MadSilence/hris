"use client";

import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import type {
  DocumentSendingDTO,
  SendingAudience,
  SendingAudiencePreview,
  SendingFieldState,
  SendingNotDelivered,
  SendingPeoplePage,
  SendingPeopleShow,
} from "@/api/modules/documentSendings/dto";
import { internalApiClient } from "@/components/clients/apiClient";
import type { SectionFilters } from "@/components/modules/documents/hooks/useDocumentsSection";
import { SIGNING_QUERY_KEY } from "@/components/modules/signing/hooks/useSigning";

const PAGE = 50;
/** How often a sending under way is read again. */
const PROGRESS_MS = 2_000;

/** Under the signing prefix, so whatever refreshes the signings refreshes these. */
export const sendingKeys = {
  list: (f: SectionFilters) => [SIGNING_QUERY_KEY, "SENDINGS", "LIST", f] as const,
  notDelivered: [SIGNING_QUERY_KEY, "SENDINGS", "NOT_DELIVERED"] as const,
  one: (id: string) => [SIGNING_QUERY_KEY, "SENDINGS", id] as const,
  people: (id: string, show: SendingPeopleShow, q: string) => [SIGNING_QUERY_KEY, "SENDINGS", id, "PEOPLE", show, q] as const,
  fields: (id: string, recipientId: string) => [SIGNING_QUERY_KEY, "SENDINGS", id, "FIELDS", recipientId] as const,
  // Apart from the rest: reading them again after every signature would make the same PDF anew.
  audience: (audience: SendingAudience) => ["DOCUMENT_SENDING", "AUDIENCE", audience] as const,
  preview: (templateId: string, userId: string) => ["DOCUMENT_SENDING", "PREVIEW", templateId, userId] as const,
};

const listParams = (f: SectionFilters) => {
  const params = new URLSearchParams();
  if (f.q.trim()) params.set("q", f.q.trim());
  f.personIds.forEach((id) => params.append("personIds", id));
  f.categoryIds.forEach((id) => params.append("categoryIds", id));
  const text = params.toString();
  return text ? `?${text}` : "";
};

/** The sendings still open; read again every moment while one of them is on its way. */
export const useDocumentSendings = (f: SectionFilters, enabled = true) =>
  useQuery<DocumentSendingDTO[]>({
    queryKey: sendingKeys.list(f),
    queryFn: () => internalApiClient.get<DocumentSendingDTO[]>(`/documents/sendings${listParams(f)}`),
    enabled,
    refetchInterval: (query) => (query.state.data?.some((sending) => sending.status === "SENDING") ? PROGRESS_MS : false),
  });

/** What the reader sent and somebody did not get, until they clear it. */
export const useNotDelivered = (enabled: boolean) =>
  useQuery<SendingNotDelivered[]>({
    queryKey: sendingKeys.notDelivered,
    queryFn: () => internalApiClient.get<SendingNotDelivered[]>("/documents/sendings/not-delivered"),
    enabled,
  });

export const useDocumentSending = (id: string) =>
  useQuery<DocumentSendingDTO>({
    queryKey: sendingKeys.one(id),
    queryFn: () => internalApiClient.get<DocumentSendingDTO>(`/documents/sendings/${id}`),
    refetchInterval: (query) => (query.state.data?.status === "SENDING" ? PROGRESS_MS : false),
  });

/** The sending's people, fifty at a time. */
export const useSendingRecipients = (id: string, show: SendingPeopleShow, q: string, enabled = true) =>
  useInfiniteQuery<SendingPeoplePage>({
    queryKey: sendingKeys.people(id, show, q),
    initialPageParam: 0,
    enabled,
    queryFn: ({ pageParam }) => {
      const params = new URLSearchParams({ show, offset: String(pageParam), size: String(PAGE), ...(q && { q }) });
      return internalApiClient.get<SendingPeoplePage>(`/documents/sendings/${id}/people?${params}`);
    },
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((n, page) => n + page.rows.length, 0);
      return last.rows.length > 0 && loaded < last.total ? loaded : undefined;
    },
    placeholderData: keepPreviousData,
  });

/** What the template needs from one person who was left out. */
export const useSendingFields = (id: string, recipientId: string, enabled: boolean) =>
  useQuery<SendingFieldState[]>({
    queryKey: sendingKeys.fields(id, recipientId),
    queryFn: () => internalApiClient.get<SendingFieldState[]>(`/documents/sendings/${id}/people/${recipientId}/fields`),
    enabled,
  });

/** Whom the choice reaches now; the previous answer stays while the next is asked. */
export const useSendingAudience = (audience: SendingAudience, enabled: boolean) =>
  useQuery<SendingAudiencePreview>({
    queryKey: sendingKeys.audience(audience),
    queryFn: () => internalApiClient.query<SendingAudiencePreview>("/documents/sendings/audience", { audience }),
    enabled,
    placeholderData: keepPreviousData,
    retry: false,
    staleTime: 30_000,
  });

/** One person's copy, before it is sent. Left behind for another person, the request is dropped. */
export const useSendingCopy = (templateId: string | null, userId: string | null) =>
  useQuery<Blob>({
    queryKey: sendingKeys.preview(templateId ?? "", userId ?? ""),
    queryFn: async ({ signal }) => {
      const response = await internalApiClient.fetch("/documents/sendings/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId, userId }),
        signal,
      });
      return response.blob();
    },
    enabled: Boolean(templateId && userId),
    retry: false,
    staleTime: 60_000,
    gcTime: 60_000,
  });

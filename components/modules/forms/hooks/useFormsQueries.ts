"use client";

import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { editorRead, savingKeys } from "@/lib/editorRead";
import type {
  AllAnswers,
  AnswersSummary,
  FillForm,
  Form,
  FormSummary,
  PersonAnswers,
  ProfileField,
  ProfileForm,
  Sending,
  SendingPerson,
  SendingRow,
} from "@/models/forms";

/** Every key starts with `FORMS`, so one invalidation refreshes the whole area. */
export const formsQueryKeys = {
  root: ["FORMS"] as const,
  list: ["FORMS", "LIST"] as const,
  archived: ["FORMS", "ARCHIVED"] as const,
  one: (id: string) => ["FORMS", "ONE", id] as const,
  profileFields: ["FORMS", "PROFILE_FIELDS"] as const,
  sendings: ["FORMS", "SENDINGS"] as const,
  sending: (id: string) => ["FORMS", "SENDING", id] as const,
  summary: (id: string) => ["FORMS", "SENDING", id, "SUMMARY"] as const,
  people: (id: string) => ["FORMS", "SENDING", id, "PEOPLE"] as const,
  personAnswers: (id: string, recipientId: string) => ["FORMS", "SENDING", id, "PERSON", recipientId] as const,
  questionAnswers: (id: string, questionId: string) => ["FORMS", "SENDING", id, "QUESTION", questionId] as const,
  fill: (recipientId: string) => ["FORMS", "FILL", recipientId] as const,
  person: (userId: string) => ["FORMS", "PERSON", userId] as const,
  profileAnswers: (recipientId: string) => ["FORMS", "PROFILE_ANSWERS", recipientId] as const,
};

export const useForms = (enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<FormSummary[]>({ queryKey: formsQueryKeys.list, queryFn: () => internalApiClient.get<FormSummary[]>("/forms"), enabled });
};

/** The archive: its count lights the "Archived" chip, so the page asks for it always. */
export const useArchivedForms = (enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<FormSummary[]>({
    queryKey: formsQueryKeys.archived,
    queryFn: () => internalApiClient.get<FormSummary[]>("/forms?archived=true"),
    enabled,
  });
};

/** Several forms at once, in the order asked — a template's preview shows the forms its questionnaires send. */
export const useFormsById = (ids: string[], enabled: boolean) => {
  const { internalApiClient } = useAppDataContext();
  return useQueries({
    queries: ids.map((id) => ({
      queryKey: formsQueryKeys.one(id),
      queryFn: () => internalApiClient.get<Form>(`/forms/${id}`),
      enabled,
      retry: false,
    })),
  });
};

export const useForm = (id: string | null, { refetchOnFocus = false }: { refetchOnFocus?: boolean } = {}) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<Form>({
    queryKey: formsQueryKeys.one(id ?? ""),
    queryFn: () => internalApiClient.get<Form>(`/forms/${id}`),
    enabled: Boolean(id),
    retry: false,
    // The editor holds what is typed; a refetch under it would undo a keystroke. A page showing a form that is being
    // edited in another tab asks for one.
    refetchOnWindowFocus: refetchOnFocus,
  });
};

export const useProfileFields = (enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<ProfileField[]>({
    queryKey: formsQueryKeys.profileFields,
    queryFn: () => internalApiClient.get<ProfileField[]>("/forms/profile-fields"),
    enabled,
    staleTime: 60_000,
  });
};

export const useSendings = () => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<SendingRow[]>({
    queryKey: formsQueryKeys.sendings,
    queryFn: () => internalApiClient.get<SendingRow[]>("/forms/sendings"),
  });
};

export const useSending = (id: string) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<Sending>({
    queryKey: formsQueryKeys.sending(id),
    queryFn: () => internalApiClient.get<Sending>(`/forms/sendings/${id}`),
    retry: false,
  });
};

export const useSendingSummary = (id: string, enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<AnswersSummary>({
    queryKey: formsQueryKeys.summary(id),
    queryFn: () => internalApiClient.get<AnswersSummary>(`/forms/sendings/${id}/summary`),
    enabled,
  });
};

export const useSendingPeople = (id: string, enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<SendingPerson[]>({
    queryKey: formsQueryKeys.people(id),
    queryFn: () => internalApiClient.get<SendingPerson[]>(`/forms/sendings/${id}/people`),
    enabled,
  });
};

export const usePersonAnswers = (id: string, recipientId: string | null) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<PersonAnswers>({
    queryKey: formsQueryKeys.personAnswers(id, recipientId ?? ""),
    queryFn: () => internalApiClient.get<PersonAnswers>(`/forms/sendings/${id}/people/${recipientId}`),
    enabled: Boolean(recipientId),
  });
};

export const useQuestionAnswers = (id: string, questionId: string | null) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<AllAnswers>({
    queryKey: formsQueryKeys.questionAnswers(id, questionId ?? ""),
    queryFn: () => internalApiClient.get<AllAnswers>(`/forms/sendings/${id}/questions/${questionId}`),
    enabled: Boolean(questionId),
  });
};

export const useFillForm = (recipientId: string | null) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<FillForm>({
    queryKey: formsQueryKeys.fill(recipientId ?? ""),
    ...editorRead(() => internalApiClient.get<FillForm>(`/forms/answer/${recipientId}`), savingKeys.formAnswers(recipientId ?? "")),
    enabled: Boolean(recipientId),
    retry: false,
    refetchOnWindowFocus: false,
  });
};

export const usePersonForms = (userId: string) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<ProfileForm[]>({
    queryKey: formsQueryKeys.person(userId),
    queryFn: () => internalApiClient.get<ProfileForm[]>(`/forms/people/${userId}`),
  });
};

export const useProfileAnswers = (recipientId: string | null) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<PersonAnswers>({
    queryKey: formsQueryKeys.profileAnswers(recipientId ?? ""),
    queryFn: () => internalApiClient.get<PersonAnswers>(`/forms/people/answers/${recipientId}`),
    enabled: Boolean(recipientId),
  });
};

/** Re-reads everything Forms shows: a send, a close or an answer changes several lists at once. */
export const useInvalidateForms = () => {
  const queryClient = useQueryClient();
  return useCallback(() => queryClient.invalidateQueries({ queryKey: formsQueryKeys.root }), [queryClient]);
};

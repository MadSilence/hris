"use client";

import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { editorRead, savingKeys } from "@/lib/editorRead";
import { savesArrived } from "@/lib/feedback/savesOnTheirWay";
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
import { formsQueryKeys } from "@/lib/queryKeys/forms";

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
    queryFn: async () => {
      // The editor just left may still be sending its last words.
      if (id) await savesArrived(savingKeys.form(id));
      return internalApiClient.get<Form>(`/forms/${id}`);
    },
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

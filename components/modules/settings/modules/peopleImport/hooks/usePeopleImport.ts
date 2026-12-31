"use client";

import { errorCodes } from "@/lib/errors/codes";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import type { ActionResult } from "@/lib/errors/withActionError";
import type {
  PeopleImportDTO,
  PeopleImportKind,
  PeopleImportRowDTO,
  PeopleImportRowsEditRequest,
  PeopleImportUpdateRequest,
} from "@/api/modules/peopleImport/dto";
import {
  applyPeopleImportAction,
  checkPeopleImportAction,
  discardPeopleImportAction,
  editPeopleImportRowsAction,
  invitePeopleImportAction,
  updatePeopleImportAction,
} from "@/components/modules/settings/modules/peopleImport/actions";
import { ActionError } from "@/lib/errors/ActionError";
import { unwrapAction } from "@/lib/errors/unwrapAction";

export const peopleImportQueryKeys = {
  current: ["PEOPLE_IMPORT", "current"] as const,
  unfinished: ["PEOPLE_IMPORT", "unfinished"] as const,
  kinds: ["PEOPLE_IMPORT", "kinds"] as const,
  rows: (id: string, errorsOnly: boolean) => ["PEOPLE_IMPORT", id, "rows", errorsOnly] as const,
};

/**
 * The import the page shows — the caller's own unfinished one, else the newest — or the one they chose to go on
 * with. While it is being applied the page asks every second and a half: the job has nothing to push its progress with.
 */
export const useCurrentPeopleImport = (resumedId: string | null) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<PeopleImportDTO | null>({
    queryKey: peopleImportQueryKeys.current,
    queryFn: async () =>
      (await internalApiClient.get<PeopleImportDTO | undefined>(`/people-imports/${resumedId ?? "current"}`)) ?? null,
    refetchInterval: (query) => (query.state.data?.status === "APPLYING" ? 1500 : false),
    refetchIntervalInBackground: true,
  });
};

/** An import left unfinished, offered beside the upload; never served from a cache drawn before a step. */
export const useUnfinishedPeopleImport = () => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<PeopleImportDTO | null>({
    queryKey: peopleImportQueryKeys.unfinished,
    queryFn: async () => (await internalApiClient.get<PeopleImportDTO | undefined>("/people-imports/unfinished")) ?? null,
    staleTime: 0,
    gcTime: 0,
  });
};

/** The kinds this caller may run, in move-in order — the cards of the first step. */
export const useImportKinds = () => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<PeopleImportKind[]>({
    queryKey: peopleImportQueryKeys.kinds,
    queryFn: () => internalApiClient.get<PeopleImportKind[]>("/people-imports/kinds"),
    staleTime: 60_000,
  });
};

export const usePeopleImportRows = (id: string | undefined, errorsOnly: boolean, enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<PeopleImportRowDTO[]>({
    queryKey: peopleImportQueryKeys.rows(id ?? "none", errorsOnly),
    queryFn: () => internalApiClient.get<PeopleImportRowDTO[]>(`/people-imports/${id}/rows?errorsOnly=${errorsOnly}`),
    enabled: Boolean(id) && enabled,
  });
};


/**
 * Every step answers the whole import; it becomes the page's state at once, and its rows are re-read. A step
 * refused as stale, or because the check run again found errors, reloads the import: the page shows what is there now.
 */
const RELOADS: readonly string[] = [errorCodes.peopleImport.IMPORT_CHANGED, errorCodes.peopleImport.IMPORT_NOT_CHECKED];

const useStepMutation = <V,>(run: (variables: V) => Promise<ActionResult<PeopleImportDTO>>) => {
  const queryClient = useQueryClient();
  return useMutation<PeopleImportDTO, Error, V>({
    mutationFn: async (variables) => unwrapAction(await run(variables)),
    onSuccess: (dto) => {
      queryClient.setQueryData(peopleImportQueryKeys.current, dto);
      void queryClient.invalidateQueries({ queryKey: ["PEOPLE_IMPORT", dto.id] });
    },
    onError: (error) => {
      if (error instanceof ActionError && error.code && RELOADS.includes(error.code)) {
        void queryClient.invalidateQueries({ queryKey: ["PEOPLE_IMPORT"] });
      }
    },
  });
};

/**
 * The upload — through the route handler rather than an action (the action body limit), and through
 * `InternalApiClient.fetch` so a refusal is typed and a stale session is renewed like everywhere else.
 */
export const useUploadPeopleImport = (onUploaded?: () => void) => {
  const { internalApiClient } = useAppDataContext();
  const queryClient = useQueryClient();
  return useMutation<PeopleImportDTO, Error, { file: File; kind: PeopleImportKind }>({
    mutationFn: async ({ file, kind }) => {
      const form = new FormData();
      form.append("file", file, file.name);
      const response = await internalApiClient.fetch(`/people-imports?kind=${kind}`, { method: "POST", body: form });
      return (await response.json()) as PeopleImportDTO;
    },
    onSuccess: (dto) => {
      onUploaded?.();
      queryClient.setQueryData(peopleImportQueryKeys.current, dto);
    },
  });
};

export const useUpdatePeopleImport = () =>
  useStepMutation((input: { id: string; body: PeopleImportUpdateRequest }) => updatePeopleImportAction(input));

export const useCheckPeopleImport = () => useStepMutation((id: string) => checkPeopleImportAction(id));

export const useApplyPeopleImport = () => 
  useStepMutation((input: { id: string; version: number }) => applyPeopleImportAction(input));

export const useInvitePeopleImport = () => useStepMutation((id: string) => invitePeopleImportAction(id));

export const useDiscardPeopleImport = () => useStepMutation((id: string) => discardPeopleImportAction(id));

/** The preview editor. Its answer is the import checked again, so the page redraws the new preview. */
export const useEditPeopleImportRows = () =>
  useStepMutation((input: { id: string; body: PeopleImportRowsEditRequest }) => editPeopleImportRowsAction(input));

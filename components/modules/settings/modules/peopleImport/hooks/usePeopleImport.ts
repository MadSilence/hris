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
  applyPeopleImportsAction,
  checkPeopleImportsAction,
  discardPeopleImportsAction,
  editPeopleImportRowsAction,
  invitePeopleImportAction,
  updatePeopleImportAction,
} from "@/components/modules/settings/modules/peopleImport/actions";
import { ActionError } from "@/lib/errors/ActionError";
import { unwrapAction } from "@/lib/errors/unwrapAction";

const ALL = ["PEOPLE_IMPORT"] as const;
const BATCHES = ["PEOPLE_IMPORT", "batch"] as const;

export const isUnderWay = (file: PeopleImportDTO) => file.status === "APPLYING" || file.status === "QUEUED";

/**
 * The files the page shows: the batch asked for, else the one the server opens on. While they are being applied it asks
 * every second and a half: the job has nothing to push its progress with.
 */
export const useImportBatch = (batchId: string | null) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<PeopleImportDTO[]>({
    queryKey: [...BATCHES, batchId ?? "current"],
    queryFn: () => internalApiClient.get<PeopleImportDTO[]>(`/people-imports/batches/${batchId ?? "current"}`),
    refetchInterval: (query) => (query.state.data?.some(isUnderWay) ? 1500 : false),
    refetchIntervalInBackground: true,
  });
};

/** An import left unfinished, offered beside the upload; never served from a cache drawn before a step. */
export const useUnfinishedPeopleImport = () => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<PeopleImportDTO | null>({
    queryKey: [...ALL, "unfinished"],
    queryFn: async () => (await internalApiClient.get<PeopleImportDTO | undefined>("/people-imports/unfinished")) ?? null,
    staleTime: 0,
    gcTime: 0,
  });
};

/** The kinds this caller may run, in the order they are brought in. */
export const useImportKinds = () => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<PeopleImportKind[]>({
    queryKey: [...ALL, "kinds"],
    queryFn: () => internalApiClient.get<PeopleImportKind[]>("/people-imports/kinds"),
    staleTime: 60_000,
  });
};

export const usePeopleImportRows = (id: string, errorsOnly: boolean) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<PeopleImportRowDTO[]>({
    queryKey: [...ALL, "rows", id, errorsOnly],
    queryFn: () => internalApiClient.get<PeopleImportRowDTO[]>(`/people-imports/${id}/rows?errorsOnly=${errorsOnly}`),
  });
};

/** Refused as stale, or because the check run again found errors: the page then reloads what is there now. */
const RELOADS: readonly string[] = [errorCodes.peopleImport.IMPORT_CHANGED, errorCodes.peopleImport.IMPORT_NOT_CHECKED];

/** Every step answers the whole batch; it becomes the page's state at once, and the rows are read again. */
const useStep = <V,>(run: (variables: V) => Promise<ActionResult<PeopleImportDTO[]>>) => {
  const queryClient = useQueryClient();
  return useMutation<PeopleImportDTO[], Error, V>({
    mutationFn: async (variables) => unwrapAction(await run(variables)),
    onSuccess: (files) => {
      const batchId = files[0]?.batchId;
      queryClient.setQueriesData<PeopleImportDTO[]>({ queryKey: BATCHES }, (shown) =>
        shown?.[0]?.batchId === batchId ? files : shown);
      void queryClient.invalidateQueries({ queryKey: [...ALL, "rows"] });
    },
    onError: (error) => {
      if (error instanceof ActionError && error.code && RELOADS.includes(error.code)) {
        void queryClient.invalidateQueries({ queryKey: ALL });
      }
    },
  });
};

export const useUpdatePeopleImport = () =>
  useStep((input: { batchId: string; id: string; body: PeopleImportUpdateRequest }) => updatePeopleImportAction(input));

export const useEditPeopleImportRows = () =>
  useStep((input: { batchId: string; id: string; body: PeopleImportRowsEditRequest }) => editPeopleImportRowsAction(input));

export const useCheckPeopleImports = () => useStep((batchId: string) => checkPeopleImportsAction(batchId));

export const useApplyPeopleImports = () =>
  useStep((files: PeopleImportDTO[]) =>
    applyPeopleImportsAction({
      batchId: files[0].batchId,
      versions: Object.fromEntries(files.map((file) => [file.id, file.version])),
    }));

export const useInvitePeopleImport = () =>
  useStep((input: { batchId: string; id: string }) => invitePeopleImportAction(input));

export const useDiscardPeopleImports = () => {
  const queryClient = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: async (batchId) => unwrapAction(await discardPeopleImportsAction(batchId)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ALL }),
  });
};

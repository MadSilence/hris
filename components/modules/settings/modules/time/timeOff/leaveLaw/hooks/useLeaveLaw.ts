import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getLeaveLawChangesQueryKey,
  getLeaveLawCountriesQueryKey,
  getLeaveTypesQueryKey,
  getTimeOffPoliciesQueryKey,
} from "@/components/modules/settings/modules/time/timeOff/utils";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { addLeaveLawPoliciesAction } from "../actions/addLeaveLawPoliciesAction";
import { hideLeaveLawChangeAction } from "../actions/hideLeaveLawChangeAction";
import { removeLeaveLawDraftsAction } from "../actions/removeLeaveLawDraftsAction";
import { leaveLawService } from "../services";

/** The countries whose law is ready as policies; only for somebody who may add one. */
export const useLeaveLawCountries = (enabled: boolean) =>
  useQuery({ queryKey: getLeaveLawCountriesQueryKey(), queryFn: () => leaveLawService.countries(), enabled });

/** What laws changed: the notes on show, or everything about one policy. */
export const useLeaveLawChanges = (policyId?: string, enabled = true) =>
  useQuery({ queryKey: getLeaveLawChangesQueryKey(policyId), queryFn: () => leaveLawService.changes(policyId), enabled });

/** Adding or removing drafts can make a category, and marks what the picker offers as added. */
const useRefreshPolicies = () => {
  const queryClient = useQueryClient();
  return () => Promise.all([getTimeOffPoliciesQueryKey(), getLeaveTypesQueryKey(), getLeaveLawCountriesQueryKey()]
    .map((queryKey) => queryClient.invalidateQueries({ queryKey })));
};

export const useAddLeaveLawPolicies = () => {
  const refresh = useRefreshPolicies();
  return useMutation({
    mutationFn: async (input: { countryCode: string; keys: string[] }) => unwrapAction(await addLeaveLawPoliciesAction(input)),
    onSuccess: refresh,
  });
};

export const useRemoveLeaveLawDrafts = () => {
  const refresh = useRefreshPolicies();
  return useMutation({ mutationFn: async () => unwrapAction(await removeLeaveLawDraftsAction()), onSuccess: refresh });
};

export const useHideLeaveLawChange = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { countryCode: string; lawFrom: string }) => unwrapAction(await hideLeaveLawChangeAction(input)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: getLeaveLawChangesQueryKey() }),
  });
};

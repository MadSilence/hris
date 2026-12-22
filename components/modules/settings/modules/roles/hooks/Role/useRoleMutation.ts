import { useMutation } from "@tanstack/react-query";
import type { ActionResult } from "@/lib/errors/withActionError";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { withStepUpAction } from "@/components/modules/mfa/stepUp";
import { useInvalidateRolesQuery } from "@/components/modules/settings/modules/roles/hooks/useRoles";

/**
 * A change to the roles: the list is read again after it, and a refusal keeps its code and request id. `stepUp` for
 * a change that may appoint or dismiss administrators — it asks "confirm it is you" and replays.
 */
export const useRoleMutation = <TInput, TOutput>(
  action: (input: TInput) => Promise<ActionResult<TOutput>>,
  options: { stepUp?: boolean; onSuccess?: () => Promise<void> | void } = {},
) => {
  const revalidateRolesQuery = useInvalidateRolesQuery();
  const { stepUp = false, onSuccess } = options;
  return useMutation({
    mutationFn: async (input: TInput) =>
      unwrapAction(await (stepUp ? withStepUpAction(() => action(input)) : action(input))),
    onSuccess: async () => {
      revalidateRolesQuery();
      await onSuccess?.();
    },
  });
};

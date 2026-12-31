import { useMutation } from "@tanstack/react-query";
import type { ActionResult } from "@/lib/errors/withActionError";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateRolesQuery } from "@/components/modules/settings/modules/roles/hooks/useRoles";

/**
 * A change to the roles: the list is read again after it, and a refusal keeps its code and request id.
 */
export const useRoleMutation = <TInput, TOutput>(
  action: (input: TInput) => Promise<ActionResult<TOutput>>,
  options: { onSuccess?: () => Promise<void> | void } = {},
) => {
  const revalidateRolesQuery = useInvalidateRolesQuery();
  return useMutation({
    mutationFn: async (input: TInput) => unwrapAction(await action(input)),
    onSuccess: async () => {
      revalidateRolesQuery();
      await options.onSuccess?.();
    },
  });
};

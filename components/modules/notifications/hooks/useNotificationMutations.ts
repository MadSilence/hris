import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import {
  clearInboxDayAction,
  clearNotificationsAction,
  deleteTestItemsAction,
  moveNotificationsBackAction,
} from "@/components/modules/notifications/actions/notificationActions";
import { useInvalidateNotifications } from "@/components/modules/notifications/hooks/useNotifications";
import type { InboxDay } from "@/models/notifications";

/** Clear, clear a day, move back: each resolves once the lists are read again, so nothing it hid flashes back. */
export const useClearNotifications = () => {
  const invalidate = useInvalidateNotifications();
  return useMutation({
    mutationFn: async (ids: string[]) => unwrapAction(await clearNotificationsAction(ids)),
    onSuccess: invalidate,
  });
};

export const useClearInboxDay = () => {
  const invalidate = useInvalidateNotifications();
  return useMutation({
    mutationFn: async (day: Pick<InboxDay, "from" | "to">): Promise<string[]> => unwrapAction(await clearInboxDayAction(day)) ?? [],
    onSuccess: invalidate,
  });
};

export const useMoveNotificationsBack = () => {
  const invalidate = useInvalidateNotifications();
  return useMutation({
    mutationFn: async (ids: string[]) => unwrapAction(await moveNotificationsBackAction(ids)),
    onSuccess: invalidate,
  });
};

export const useDeleteTestItems = () => {
  const invalidate = useInvalidateNotifications();
  return useMutation({
    mutationFn: async (automationId: string | null) => unwrapAction(await deleteTestItemsAction(automationId)),
    onSuccess: invalidate,
  });
};

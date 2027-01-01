import { useQuery } from "@tanstack/react-query";

import { notificationsService } from "@/components/modules/notifications/services/notificationsService";
import { getNotificationPreferencesQueryKey } from "@/lib/queryKeys/notifications";

export const useNotificationPreferences = () => {
  return useQuery({
    queryKey: getNotificationPreferencesQueryKey(),
    queryFn: () => notificationsService.listPreferences(),
  });
};

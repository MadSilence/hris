import { useQuery } from "@tanstack/react-query";

import { notificationsService } from "@/components/modules/notifications/services/notificationsService";
import { getNotificationPreferencesQueryKey } from "@/components/modules/notifications/utils/notificationsQueryKeys";

export const useNotificationPreferences = () => {
  return useQuery({
    queryKey: getNotificationPreferencesQueryKey(),
    queryFn: () => notificationsService.listPreferences(),
  });
};

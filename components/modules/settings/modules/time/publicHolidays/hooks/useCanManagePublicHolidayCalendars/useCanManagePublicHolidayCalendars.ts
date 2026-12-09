"use client";

import { useAccess } from "@/components/auth/useAccess";
import { canAccess } from "@/models/access";

/**
 * Whether the caller may change holiday calendars. The resource has VIEW and MANAGE only, so MANAGE is the
 * write right. UX only: the backend refuses regardless. Access still loading reads as "may not", so a
 * control never flickers.
 */
export const useCanManagePublicHolidayCalendars = (): boolean => {
  const { access } = useAccess();
  return canAccess({ access, resource: "ORG.PUBLIC_HOLIDAY_CALENDAR", action: "MANAGE" });
};

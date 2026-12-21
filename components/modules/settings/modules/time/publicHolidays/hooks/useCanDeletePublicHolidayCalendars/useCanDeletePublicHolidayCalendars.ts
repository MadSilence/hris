"use client";

import { useAccess } from "@/components/auth/useAccess";
import { canAccess } from "@/models/access";

/** Deleting a whole calendar is the one write kept for MANAGE; deleting a day is an edit of the year. */
export const useCanDeletePublicHolidayCalendars = (): boolean => {
  const { access } = useAccess();
  return canAccess({ access, resource: "ORG.PUBLIC_HOLIDAY_CALENDAR", action: "MANAGE" });
};

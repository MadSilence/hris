import { useQuery } from "@tanstack/react-query";
import { getPublicHolidayTemplatesQueryKey } from "@/components/modules/settings/modules/time/publicHolidays/utils";
import {
  publicHolidayTemplatesService
} from "@/components/modules/settings/modules/time/publicHolidays/services/publicHolidayTemplatesService";

type UsePublicHolidayTemplatesArgs = {
  enabled?: boolean;
};

/**
 * The template catalogue, for the "create from a template" flow. `enabled` matters: the catalogue is its
 * own resource (`ORG.PUBLIC_HOLIDAY_TEMPLATE`), and asking it from a closed modal shows a VIEW-only
 * reader a permission card they never asked for.
 */
export const usePublicHolidayTemplates = ({
  enabled = true,
}: UsePublicHolidayTemplatesArgs = {}) => {
  return useQuery({
    queryKey: getPublicHolidayTemplatesQueryKey(),
    queryFn: () => publicHolidayTemplatesService.list(),
    enabled,
  });
};

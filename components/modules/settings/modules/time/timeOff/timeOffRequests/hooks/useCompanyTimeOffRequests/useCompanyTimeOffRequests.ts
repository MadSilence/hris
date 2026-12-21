import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { getCompanyTimeOffRequestsQueryKey } from "@/components/modules/settings/modules/time/timeOff/utils";
import { timeOffRequestsService } from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/services/timeOffRequestsService";
import type { TimeOffRequestListFilters } from "@/models/timeOff";

/** The requests of everybody whose leave the reader may see, the latest leave first, a page at a time. */
export const useCompanyTimeOffRequests = (filters: TimeOffRequestListFilters) =>
  useInfiniteQuery({
    queryKey: getCompanyTimeOffRequestsQueryKey(filters),
    queryFn: ({ pageParam }) => timeOffRequestsService.listCompany(filters, pageParam),
    initialPageParam: 0,
    getNextPageParam: (last, _pages, page) => (last.hasMore ? page + 1 : undefined),
    placeholderData: keepPreviousData,
  });

import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { calendarFeedsRoutes } from "@/api/modules/calendarFeeds/routes";

export const GET = apiRequestWrapper(async (req: Request) => calendarFeedsRoutes.list(req));

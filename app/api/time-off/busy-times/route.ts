import { apiRequestWrapper } from "@/api/utils/apiRequestWrapper";
import { timeOffBusyTimesRoutes } from "@/api/modules/timeOff/timeOffBusyTimes/routes";

export const GET = apiRequestWrapper(async (req: Request) => {
  return timeOffBusyTimesRoutes.list(req);
});

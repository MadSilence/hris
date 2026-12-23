import { hrisTimeOffBusyTimesService } from "@/api/modules/timeOff/timeOffBusyTimes/services";

export class TimeOffBusyTimesRoutes {
  public async list(_req: Request) {
    return Response.json(await hrisTimeOffBusyTimesService.list());
  }

  public async days(req: Request) {
    const q = new URL(req.url).searchParams;
    return Response.json(
      await hrisTimeOffBusyTimesService.days({
        userId: q.get("userId") ?? "",
        policyId: q.get("policyId") ?? "",
        startDate: q.get("startDate") ?? "",
        endDate: q.get("endDate") ?? "",
      }),
    );
  }
}

export const timeOffBusyTimesRoutes = new TimeOffBusyTimesRoutes();

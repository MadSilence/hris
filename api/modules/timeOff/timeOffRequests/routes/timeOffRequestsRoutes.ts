import { hrisTimeOffRequestsService } from "@/api/modules/timeOff/timeOffRequests/services";
import { asTimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto";

// Mutations go through server actions; reads go through these methods only where a route handler exists.
export class TimeOffRequestsRoutes {
  public async previewDuration(req: Request) {
    const url = new URL(req.url);
    const data = await hrisTimeOffRequestsService.previewDuration(
      url.searchParams.get("assignmentId") ?? "",
      url.searchParams.get("startDate") ?? "",
      url.searchParams.get("endDate") ?? "",
      {
        startPart: asTimeOffDayPart(url.searchParams.get("startPart")),
        endPart: asTimeOffDayPart(url.searchParams.get("endPart")),
      },
    );
    return Response.json(data);
  }

  public async previewApprovers(req: Request) {
    const url = new URL(req.url);
    return Response.json(
      await hrisTimeOffRequestsService.previewApprovers(url.searchParams.get("assignmentId") ?? ""),
    );
  }

  public async listOverlaps(req: Request) {
    const url = new URL(req.url);
    const data = await hrisTimeOffRequestsService.listOverlaps(
      url.searchParams.get("userId") ?? "",
      url.searchParams.get("startDate") ?? "",
      url.searchParams.get("endDate") ?? ""
    );
    return Response.json(data);
  }

  public async getDecisionContext(id: string) {
    return Response.json(await hrisTimeOffRequestsService.getDecisionContext(id));
  }

  public async listAwaitingMe(_req: Request) {
    const data = await hrisTimeOffRequestsService.listAwaitingMe();
    return Response.json(data);
  }

  public async listByUserId(req: Request, userId: string) {
    const params = new URL(req.url).searchParams;
    const yearParam = params.get("year");
    const data = await hrisTimeOffRequestsService.listByUserId(userId, {
      year: yearParam ? Number(yearParam) : null,
      status: params.get("status"),
    });
    return Response.json(data);
  }
}

export const timeOffRequestsRoutes = new TimeOffRequestsRoutes();
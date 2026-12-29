import type { SaveTimeOffPolicyRequest } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { hrisTimeOffPoliciesService } from "@/api/modules/timeOff/timeOffPolicies/services/";

// Mutations go through server actions; reads go through these methods only where a route handler exists.
export class TimeOffPoliciesRoutes {
  public async list(_req: Request) {
    const data = await hrisTimeOffPoliciesService.list();
    return Response.json(data);
  }

  public async exportPolicies(req: Request) {
    const url = new URL(req.url);
    const format = url.searchParams.get("format") === "xlsx" ? "xlsx" : "csv";
    const backendResponse = await hrisTimeOffPoliciesService.exportPolicies(format);
    return new Response(backendResponse.body, {
      status: backendResponse.status,
      headers: {
        "Content-Type":
          backendResponse.headers.get("content-type") ?? "application/octet-stream",
        "Content-Disposition":
          backendResponse.headers.get("content-disposition") ?? "attachment",
      },
    });
  }

  public async history(_req: Request, id: string) {
    return Response.json(await hrisTimeOffPoliciesService.history(id));
  }

  public async lastChange(_req: Request, id: string) {
    return Response.json(await hrisTimeOffPoliciesService.lastChange(id));
  }

  public async archiveImpact(_req: Request, id: string) {
    return Response.json(await hrisTimeOffPoliciesService.archiveImpact(id));
  }

  public async belowLimit(_req: Request, id: string) {
    return Response.json(await hrisTimeOffPoliciesService.belowLimit(id));
  }

  public async changeImpact(req: Request, id: string) {
    const body = (await req.json()) as SaveTimeOffPolicyRequest;
    return Response.json(await hrisTimeOffPoliciesService.changeImpact(id, body));
  }

  public async plannedChange(_req: Request, id: string) {
    return Response.json(await hrisTimeOffPoliciesService.plannedChange(id));
  }

  public async settings(_req: Request, id: string) {
    return Response.json(await hrisTimeOffPoliciesService.settings(id));
  }
}

export const timeOffPoliciesRoutes = new TimeOffPoliciesRoutes();

import { hrisLeaveLawService } from "@/api/modules/timeOff/leaveLaw/services";

export class LeaveLawRoutes {
  public async countries(_req: Request) {
    return Response.json(await hrisLeaveLawService.countries());
  }

  public async changes(req: Request) {
    const policyId = new URL(req.url).searchParams.get("policyId") ?? undefined;
    return Response.json(await hrisLeaveLawService.changes(policyId));
  }
}

export const leaveLawRoutes = new LeaveLawRoutes();

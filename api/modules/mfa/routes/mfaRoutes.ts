import { hrisMfaService } from "@/api/modules/mfa/services";

export class MfaRoutes {
  public async status() {
    return Response.json(await hrisMfaService.status());
  }

  public async securitySettings() {
    return Response.json(await hrisMfaService.securitySettings());
  }

  public async securityCoverage(req: Request) {
    const params = new URL(req.url).searchParams;
    const limit = params.get("limit");
    return Response.json(await hrisMfaService.securityCoverage({
      q: params.get("q"),
      cursor: params.get("cursor"),
      limit: limit ? Number(limit) : undefined,
    }));
  }
}

export const mfaRoutes = new MfaRoutes();

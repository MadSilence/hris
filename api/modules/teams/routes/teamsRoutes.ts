import { hrisTeamsService } from "@/api/modules/teams/services";

export class TeamsRoutes {
  public async list(req: Request) {
    const includeArchived = new URL(req.url).searchParams.get("includeArchived") === "true";
    const data = await hrisTeamsService.list(includeArchived);
    return Response.json(data);
  }

  public async people(_req: Request) {
    const data = await hrisTeamsService.people();
    return Response.json(data);
  }
}

export const teamsRoutes = new TeamsRoutes();

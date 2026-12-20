import { hrisDelegationsService } from "@/api/modules/delegations/services";

export class DelegationsRoutes {
  public async list() {
    return Response.json(await hrisDelegationsService.list());
  }

  public async ofPerson(userId: string) {
    return Response.json(await hrisDelegationsService.ofPerson(userId));
  }
}

export const delegationsRoutes = new DelegationsRoutes();

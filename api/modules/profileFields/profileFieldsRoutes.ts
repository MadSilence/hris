import { profileFieldsService } from "@/api/modules/profileFields/profileFieldsService";

class ProfileFieldsRoutes {
  public async get() {
    return Response.json(await profileFieldsService.get());
  }
}

export const profileFieldsRoutes = new ProfileFieldsRoutes();

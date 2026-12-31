import { hrisUserSettingsService } from "@/api/modules/userSettings/services";

export class UserSettingsRoutes {
  public async getUserSettings() {
    return Response.json(await hrisUserSettingsService.getUserSettings());
  }
}

export const userSettingsRoutes = new UserSettingsRoutes();

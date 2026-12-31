import { hrisNotificationsService } from "@/api/modules/notifications/services";

export class NotificationsRoutes {
  public async updates(req: Request) {
    return Response.json(await hrisNotificationsService.list("updates", new URL(req.url).searchParams.get("cursor")));
  }

  public async history(req: Request) {
    return Response.json(await hrisNotificationsService.list("history", new URL(req.url).searchParams.get("cursor")));
  }

  public async waitingCount(_req: Request) {
    return Response.json({ count: await hrisNotificationsService.waitingCount() });
  }

  public async waitingOnMe(_req: Request) {
    const data = await hrisNotificationsService.waitingOnMe();
    return Response.json(data);
  }

  public async listPreferences(_req: Request) {
    const data = await hrisNotificationsService.listPreferences();
    return Response.json(data);
  }
}

export const notificationsRoutes = new NotificationsRoutes();

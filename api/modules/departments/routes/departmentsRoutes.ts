import { hrisDepartmentsService } from "@/api/modules/departments/services";

export class DepartmentsRoutes {
  public async list(_req: Request) {
    const data = await hrisDepartmentsService.list();
    return Response.json(data);
  }

  public async tree(req: Request) {
    const url = new URL(req.url);
    const includeArchived = url.searchParams.get("includeArchived") === "true";
    const data = await hrisDepartmentsService.tree(includeArchived);
    return Response.json(data);
  }
}

export const departmentsRoutes = new DepartmentsRoutes();

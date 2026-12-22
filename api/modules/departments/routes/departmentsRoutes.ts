import { hrisDepartmentsService } from "@/api/modules/departments/services";

export class DepartmentsRoutes {
  public async list(_req: Request) {
    const data = await hrisDepartmentsService.list();
    return Response.json(data);
  }

  public async tree(req: Request) {
    const url = new URL(req.url);
    const nested = url.searchParams.get("nested") !== "false";
    const includeArchived = url.searchParams.get("includeArchived") === "true";
    const data = await hrisDepartmentsService.tree(nested, includeArchived);
    return Response.json(data);
  }

  public async getById(_req: Request, id: string) {
    const data = await hrisDepartmentsService.getById(id);
    return Response.json(data);
  }

  public async restoreImpact(_req: Request, id: string) {
    const data = await hrisDepartmentsService.restoreImpact(id);
    return Response.json(data);
  }

  public async exportTree(req: Request, id: string) {
    const url = new URL(req.url);
    const backendResponse = await hrisDepartmentsService.exportTree(id, {
      format: url.searchParams.get("format") === "csv" ? "csv" : "xlsx",
      includeSubNodes: url.searchParams.get("includeSubNodes") === "true",
      includePeople: url.searchParams.get("includePeople") === "true",
    });
    return new Response(backendResponse.body, {
      status: backendResponse.status,
      headers: {
        "Content-Type": backendResponse.headers.get("content-type") ?? "application/octet-stream",
        "Content-Disposition": backendResponse.headers.get("content-disposition") ?? "attachment",
      },
    });
  }
}

export const departmentsRoutes = new DepartmentsRoutes();

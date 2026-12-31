import { hrisCompanyExportService } from "@/api/modules/companyExport/services";
import { streamBinary } from "@/api/utils/exportResponse/exportResponse";
import type { FilterDTO } from "@/models/user/fields";

export class CompanyExportRoutes {
  public async list() {
    return Response.json(await hrisCompanyExportService.list());
  }

  /** A read sent as a POST: the filter does not fit an address. */
  public async people(req: Request) {
    const { filters } = (await req.json()) as { filters: FilterDTO[] };
    return Response.json(await hrisCompanyExportService.people(filters));
  }

  public async file(id: string) {
    return streamBinary(await hrisCompanyExportService.file(id));
  }
}

export const companyExportRoutes = new CompanyExportRoutes();

"use server";

import { hrisCompanyExportService } from "@/api/modules/companyExport/services";
import type { CompanyExportCreateRequest, CompanyExportDTO } from "@/api/modules/companyExport/dto";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";

export async function createCompanyExportAction(request: CompanyExportCreateRequest): Promise<ActionResult<CompanyExportDTO>> {
  return runAction("createCompanyExportAction", () => hrisCompanyExportService.create(request));
}

export async function retryCompanyExportAction(id: string): Promise<ActionResult<CompanyExportDTO>> {
  return runAction("retryCompanyExportAction", () => hrisCompanyExportService.retry(id));
}

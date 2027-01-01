"use server";

import { toActionError } from "@/lib/errors/withActionError";
import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisApiCompanyService } from "@/api/modules/company/services";
import type { Company } from "@/models/company/Company";
import type { CompanySettings } from "@/models/company/CompanySettings";
import type {
  UpdateCompanyGeneralRequest,
  UpdateCompanySettingsRequest,
} from "@/api/modules/company/dto/CompanyDTO";

type ActionResult<T> = {
  status: ActionStatus;
  data?: T;
  errorMessage?: string;
};

export async function updateCompanyGeneralAction(
  body: UpdateCompanyGeneralRequest,
): Promise<ActionResult<{ company: Company; settings: CompanySettings }>> {
  try {
    const data = await hrisApiCompanyService.updateGeneral(body);
    return { status: ActionStatus.SUCCESS, data };
  } catch (error) {
    return toActionError(error, "companyActions");
  }
}

export async function updateCompanySettingsAction(
  body: UpdateCompanySettingsRequest,
): Promise<ActionResult<CompanySettings>> {
  try {
    const data = await hrisApiCompanyService.updateSettings(body);
    return { status: ActionStatus.SUCCESS, data };
  } catch (error) {
    return toActionError(error, "companyActions");
  }
}

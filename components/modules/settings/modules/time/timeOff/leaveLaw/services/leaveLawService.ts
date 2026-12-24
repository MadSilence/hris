import { internalApiClient } from "@/components/clients/apiClient";
import type { LeaveLawChangeDTO, LeaveLawCountryDTO } from "@/api/modules/timeOff/leaveLaw/dto";

export class LeaveLawService {
  public async countries(): Promise<LeaveLawCountryDTO[]> {
    return internalApiClient.get<LeaveLawCountryDTO[]>("/time-off/law/countries");
  }

  public async changes(policyId?: string): Promise<LeaveLawChangeDTO[]> {
    return internalApiClient.get<LeaveLawChangeDTO[]>(`/time-off/law/changes${policyId ? `?policyId=${policyId}` : ""}`);
  }
}

export const leaveLawService = new LeaveLawService();

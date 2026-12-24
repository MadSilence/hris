import { hrisApiLeaveLawClient } from "@/api/modules/timeOff/leaveLaw/clients";
import type { LeaveLawChangeDTO, LeaveLawCountryDTO } from "@/api/modules/timeOff/leaveLaw/dto";

export class HrisLeaveLawService {
  public async countries(): Promise<LeaveLawCountryDTO[]> {
    return hrisApiLeaveLawClient.countries();
  }

  public async add(countryCode: string, keys: string[]): Promise<void> {
    return hrisApiLeaveLawClient.add(countryCode, keys);
  }

  public async removeDrafts(): Promise<void> {
    return hrisApiLeaveLawClient.removeDrafts();
  }

  public async changes(policyId?: string): Promise<LeaveLawChangeDTO[]> {
    return hrisApiLeaveLawClient.changes(policyId);
  }

  public async hide(countryCode: string, lawFrom: string): Promise<void> {
    return hrisApiLeaveLawClient.hide(countryCode, lawFrom);
  }
}

export const hrisLeaveLawService = new HrisLeaveLawService();

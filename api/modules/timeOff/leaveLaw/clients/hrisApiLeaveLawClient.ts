import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { LeaveLawChangeDTO, LeaveLawCountryDTO } from "@/api/modules/timeOff/leaveLaw/dto";

export class HrisApiLeaveLawClient {
  private readonly BASE_PATH = "/time-off/law";

  public async countries(): Promise<LeaveLawCountryDTO[]> {
    return hrisApiClient.get<LeaveLawCountryDTO[]>(`${this.BASE_PATH}/countries`);
  }

  public async add(countryCode: string, keys: string[]): Promise<void> {
    await hrisApiClient.post<void>(`${this.BASE_PATH}/countries/${encodeURIComponent(countryCode)}`, { keys });
  }

  public async removeDrafts(): Promise<void> {
    await hrisApiClient.delete<void>(`${this.BASE_PATH}/drafts`);
  }

  /** Those not hidden, or everything the law did to one policy. */
  public async changes(policyId?: string): Promise<LeaveLawChangeDTO[]> {
    const query = policyId ? `?policyId=${encodeURIComponent(policyId)}` : "";
    return hrisApiClient.get<LeaveLawChangeDTO[]>(`${this.BASE_PATH}/changes${query}`);
  }

  public async hide(countryCode: string, lawFrom: string): Promise<void> {
    await hrisApiClient.post<void>(`${this.BASE_PATH}/changes/hide`, { countryCode, lawFrom });
  }
}

export const hrisApiLeaveLawClient = new HrisApiLeaveLawClient();

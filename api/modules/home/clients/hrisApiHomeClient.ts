import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { CelebrationsDTO, HomeMomentsDTO, WhosOutDTO } from "@/api/modules/home/dto";
import type { WhosOutAudience, WhosOutRange } from "@/models/home";

export class HrisApiHomeClient {
  public async whosOut(range: WhosOutRange, audience: WhosOutAudience): Promise<WhosOutDTO> {
    return hrisApiClient.get<WhosOutDTO>(`/home/whos-out?${new URLSearchParams({ range, audience }).toString()}`);
  }

  public async celebrations(upcoming: boolean): Promise<CelebrationsDTO> {
    return hrisApiClient.get<CelebrationsDTO>(`/home/celebrations?upcoming=${upcoming}`);
  }

  public async moments(): Promise<HomeMomentsDTO> {
    return hrisApiClient.get<HomeMomentsDTO>("/home/moments");
  }

  public async welcomedBack(lastDay: string): Promise<void> {
    await hrisApiClient.postNoContent(`/home/moments/welcomed-back?${new URLSearchParams({ lastDay }).toString()}`);
  }

  public async toldFirstTimeOff(): Promise<void> {
    await hrisApiClient.postNoContent("/home/moments/first-time-off");
  }
}

export const hrisApiHomeClient = new HrisApiHomeClient();

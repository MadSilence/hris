import { hrisApiEmploymentsClient } from "@/api/modules/users/modules/employments/clients";
import type { Employment, RehirePayload } from "@/models/user/Employment";

export class HrisEmploymentsService {
  public async listByUserId(userId: string): Promise<Employment[]> {
    return hrisApiEmploymentsClient.listByUserId(userId);
  }

  public async rehire(userId: string, payload: RehirePayload): Promise<void> {
    return hrisApiEmploymentsClient.rehire(userId, payload);
  }
}

export const hrisEmploymentsService = new HrisEmploymentsService();

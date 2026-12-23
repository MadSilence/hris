import { hrisApiEmploymentsClient } from "@/api/modules/users/modules/employments/clients";
import type { CurrentEmployment, Employment, EmploymentPayload, RehirePayload } from "@/models/user/Employment";
import type { PositionHistory } from "@/models/user/PositionHistory";

export class HrisEmploymentsService {
  public async listByUserId(userId: string): Promise<Employment[]> {
    return hrisApiEmploymentsClient.listByUserId(userId);
  }

  public async current(userId: string): Promise<CurrentEmployment> {
    return hrisApiEmploymentsClient.current(userId);
  }

  public async positionHistory(userId: string): Promise<PositionHistory> {
    return hrisApiEmploymentsClient.positionHistory(userId);
  }

  public async add(userId: string, payload: EmploymentPayload): Promise<CurrentEmployment> {
    return hrisApiEmploymentsClient.add(userId, payload);
  }

  public async updatePlanned(userId: string, payload: EmploymentPayload): Promise<CurrentEmployment> {
    return hrisApiEmploymentsClient.updatePlanned(userId, payload);
  }

  public async removePlanned(userId: string): Promise<void> {
    return hrisApiEmploymentsClient.removePlanned(userId);
  }

  public async rehire(userId: string, payload: RehirePayload): Promise<void> {
    return hrisApiEmploymentsClient.rehire(userId, payload);
  }

  public async cancelRehire(userId: string): Promise<void> {
    return hrisApiEmploymentsClient.cancelRehire(userId);
  }
}

export const hrisEmploymentsService = new HrisEmploymentsService();

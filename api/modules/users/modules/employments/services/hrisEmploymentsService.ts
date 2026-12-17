import { hrisApiEmploymentsClient } from "@/api/modules/users/modules/employments/clients";
import type { CurrentEmployment, Employment, EmploymentPayload, RehirePayload } from "@/models/user/Employment";

export class HrisEmploymentsService {
  public async listByUserId(userId: string): Promise<Employment[]> {
    return hrisApiEmploymentsClient.listByUserId(userId);
  }

  public async current(userId: string): Promise<CurrentEmployment> {
    return hrisApiEmploymentsClient.current(userId);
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
}

export const hrisEmploymentsService = new HrisEmploymentsService();

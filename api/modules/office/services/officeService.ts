import { NewEntity, UpdatedEntity } from "@/models/misc";
import { hrisOfficeClient } from "@/api/modules/office/clients";
import { Office } from "@/models/office";
import { CreateOfficeRequest, UpdateOfficeRequest } from "@/api/modules/office/dto";

export class OfficeService {
  public async getOffices(): Promise<Office[]> {
    return hrisOfficeClient.getOffices();
  }

  public async createOffice(
    payload: CreateOfficeRequest
  ): Promise<NewEntity> {
    const createResponse = await hrisOfficeClient.createOffice(payload);

    return {
      id: createResponse.id,
    };
  }

  public async updateOffice(
    payload: UpdateOfficeRequest
  ): Promise<UpdatedEntity> {
    return hrisOfficeClient.updateOffice(payload);
  }
}

export const officeService = new OfficeService();

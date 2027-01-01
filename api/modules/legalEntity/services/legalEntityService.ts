import { NewEntity, UpdatedEntity } from "@/models/misc";
import { hrisLegalEntityClient } from "@/api/modules/legalEntity/clients";
import { LegalEntity } from "@/models/legalEntity";
import { CreateLegalEntityRequest, UpdateLegalEntityRequest } from "@/api/modules/legalEntity/dto";

export class LegalEntityService {
  public async getLegalEntities(): Promise<LegalEntity[]> {
    return hrisLegalEntityClient.getLegalEntities();
  }

  public async createLegalEntity(
    payload: CreateLegalEntityRequest
  ): Promise<NewEntity> {
    const createResponse = await hrisLegalEntityClient.createLegalEntity(payload);

    return {
      id: createResponse.id,
    };
  }

  public async updateLegalEntity(
    payload: UpdateLegalEntityRequest
  ): Promise<UpdatedEntity> {
    return hrisLegalEntityClient.updateLegalEntity(payload);
  }
}

export const legalEntityService = new LegalEntityService();

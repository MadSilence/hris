import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { CreateResponse, UpdateResponse } from "@/api/models/misc";
import { CreateLegalEntityRequest, LegalEntityDTO, UpdateLegalEntityRequest } from "@/api/modules/legalEntity/dto";

class HrisLegalEntityClient {
  private readonly BASE_PATH: string = "/legal-entities";

  public async getLegalEntities(): Promise<LegalEntityDTO[]> {
    return hrisApiClient.get<LegalEntityDTO[]>(`${this.BASE_PATH}?includeArchived=true`);
  }

  public async createLegalEntity(payload: CreateLegalEntityRequest) {
    return hrisApiClient.post<CreateResponse>(`${this.BASE_PATH}/create`, payload)
  }

  public async updateLegalEntity({ id, ...body }: UpdateLegalEntityRequest) {
    return hrisApiClient.patch<UpdateResponse>(`${this.BASE_PATH}/${id}`, body);
  }
}

export const hrisLegalEntityClient = new HrisLegalEntityClient();

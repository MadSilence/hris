import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { CreateResponse, UpdateResponse } from "@/api/models/misc";
import { CreateOfficeRequest, OfficeDTO, UpdateOfficeRequest } from "@/api/modules/office/dto";

class HrisOfficeClient {
  private readonly BASE_PATH: string = "/offices";

  public async getOffices(): Promise<OfficeDTO[]> {
    return hrisApiClient.get<OfficeDTO[]>(`${this.BASE_PATH}?includeArchived=true`);
  }

  public async createOffice(payload: CreateOfficeRequest) {
    return hrisApiClient.post<CreateResponse>(`${this.BASE_PATH}/create`, payload)
  }

  public async updateOffice({ id, ...body }: UpdateOfficeRequest) {
    return hrisApiClient.patch<UpdateResponse>(`${this.BASE_PATH}/${id}`, body);
  }
}

export const hrisOfficeClient = new HrisOfficeClient();

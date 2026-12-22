import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { AttributeDeleteImpact } from "@/models/attribute/DeleteImpact";

class HrisAttributeClient {
  private readonly BASE_PATH: string = "/attributes";

  public async exportAttributes(format: "csv" | "xlsx"): Promise<Response> {
    return hrisApiClient.fetch(`${this.BASE_PATH}/export?format=${format}`);
  }

  public async getAttributeImpact(id: string): Promise<AttributeDeleteImpact> {
    return hrisApiClient.get<AttributeDeleteImpact>(`${this.BASE_PATH}/${id}/delete-impact`);
  }
}

export const hrisAttributeClient = new HrisAttributeClient();

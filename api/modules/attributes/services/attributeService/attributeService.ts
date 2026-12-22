import { hrisAttributeClient } from "@/api/modules/attributes/clients/hrisAttributeClient";
import type { AttributeDeleteImpact } from "@/models/attribute/DeleteImpact";

export class AttributeService {
  public async exportAttributes(format: "csv" | "xlsx"): Promise<Response> {
    return hrisAttributeClient.exportAttributes(format);
  }

  public async getAttributeImpact(id: string): Promise<AttributeDeleteImpact> {
    return hrisAttributeClient.getAttributeImpact(id);
  }
}

export const attributeService = new AttributeService();

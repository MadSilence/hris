import { hrisApiArchiveImpactClient } from "@/api/modules/archiveImpact/clients";
import type { ArchiveConsequences, RestoreConsequences } from "@/models/archive";

export class HrisArchiveImpactService {
  public archiveImpact(basePath: string, id: string): Promise<ArchiveConsequences> {
    return hrisApiArchiveImpactClient.archiveImpact(basePath, id);
  }

  public restoreImpact(basePath: string, id: string): Promise<RestoreConsequences> {
    return hrisApiArchiveImpactClient.restoreImpact(basePath, id);
  }
}

export const hrisArchiveImpactService = new HrisArchiveImpactService();

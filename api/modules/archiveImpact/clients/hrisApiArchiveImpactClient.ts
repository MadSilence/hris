import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { ArchiveConsequences, RestoreConsequences } from "@/models/archive";

/** One answer shape for every kind of object; `basePath` is the domain's own backend path. */
export class HrisApiArchiveImpactClient {
  public async archiveImpact(basePath: string, id: string): Promise<ArchiveConsequences> {
    return hrisApiClient.get<ArchiveConsequences>(`${basePath}/${id}/archive-impact`);
  }

  public async restoreImpact(basePath: string, id: string): Promise<RestoreConsequences> {
    return hrisApiClient.get<RestoreConsequences>(`${basePath}/${id}/restore-impact`);
  }
}

export const hrisApiArchiveImpactClient = new HrisApiArchiveImpactClient();

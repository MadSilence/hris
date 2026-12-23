import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { MovePeopleInput, PlaceArchiveImpact, PlaceDeleteImpact, PlacementKind } from "@/models/placement";

const BASE_PATHS: Record<PlacementKind, string> = {
  departments: "/departments",
  teams: "/teams",
  offices: "/offices",
  "legal-entities": "/legal-entities",
  "job-roles": "/job-roles",
  "job-family": "/job-families",
};

/** One answer shape and one move for everything people belong to. */
export class HrisApiPlacementClient {
  public async archiveImpact(kind: PlacementKind, id: string): Promise<PlaceArchiveImpact> {
    return hrisApiClient.get<PlaceArchiveImpact>(`${BASE_PATHS[kind]}/${id}/archive-impact`);
  }

  public async deleteImpact(kind: PlacementKind, id: string): Promise<PlaceDeleteImpact> {
    return hrisApiClient.get<PlaceDeleteImpact>(`${BASE_PATHS[kind]}/${id}/delete-impact`);
  }

  public async movePeople({ kind, id, targetId }: MovePeopleInput): Promise<void> {
    // Leaving people without a place is said outright: a body that lost its target takes nobody out.
    await hrisApiClient.post<void>(`${BASE_PATHS[kind]}/${id}/move-people`, { targetId, leaveWithout: targetId === null });
  }
}

export const hrisApiPlacementClient = new HrisApiPlacementClient();

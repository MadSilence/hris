import { hrisApiPlacementClient } from "@/api/modules/placement/clients";
import type { MovePeopleInput, PlaceArchiveImpact, PlaceDeleteImpact, PlacementKind } from "@/models/placement";

export class HrisPlacementService {
  public archiveImpact(kind: PlacementKind, id: string): Promise<PlaceArchiveImpact> {
    return hrisApiPlacementClient.archiveImpact(kind, id);
  }

  public deleteImpact(kind: PlacementKind, id: string): Promise<PlaceDeleteImpact> {
    return hrisApiPlacementClient.deleteImpact(kind, id);
  }

  public movePeople(input: MovePeopleInput): Promise<void> {
    return hrisApiPlacementClient.movePeople(input);
  }
}

export const hrisPlacementService = new HrisPlacementService();

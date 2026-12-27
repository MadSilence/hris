import { hrisApiPlacementClient } from "@/api/modules/placement/clients";
import type { ExportFormat } from "@/api/utils/exportResponse";
import type {
  CompanyUnitKind,
  MovePeopleInput,
  PlaceArchiveImpact,
  PlaceDeleteImpact,
  PlacementKind,
  RestoreUnitInput,
} from "@/models/placement";

export class HrisPlacementService {
  public archiveImpact(kind: PlacementKind, id: string): Promise<PlaceArchiveImpact> {
    return hrisApiPlacementClient.archiveImpact(kind, id);
  }

  public deleteImpact(kind: PlacementKind, id: string): Promise<PlaceDeleteImpact> {
    return hrisApiPlacementClient.deleteImpact(kind, id);
  }

  public async archive(kind: CompanyUnitKind, id: string): Promise<void> {
    await hrisApiPlacementClient.archive(kind, id);
  }

  public async restore(kind: CompanyUnitKind, input: RestoreUnitInput): Promise<void> {
    await hrisApiPlacementClient.restore(kind, input);
  }

  public remove(kind: CompanyUnitKind, id: string): Promise<void> {
    return hrisApiPlacementClient.remove(kind, id);
  }

  /** One of them when `id` is given, the whole list otherwise. `flags` say what else goes into a unit's file. */
  public export(
    kind: CompanyUnitKind, id: string | null, format: ExportFormat, flags: Record<string, boolean> = {},
  ): Promise<Response> {
    const params = new URLSearchParams({ format });
    for (const [name, value] of Object.entries(flags)) params.set(name, String(value));
    return hrisApiPlacementClient.export(kind, id, params);
  }

  public movePeople(input: MovePeopleInput): Promise<void> {
    return hrisApiPlacementClient.movePeople(input);
  }
}

export const hrisPlacementService = new HrisPlacementService();

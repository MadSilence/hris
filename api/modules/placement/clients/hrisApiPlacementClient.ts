import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { UpdateResponse } from "@/api/models/misc";
import type {
  CompanyUnitKind,
  MovePeopleInput,
  PlaceArchiveImpact,
  PlaceDeleteImpact,
  PlacementKind,
  RestoreUnitInput,
} from "@/models/placement";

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

  public async archive(kind: CompanyUnitKind, id: string): Promise<UpdateResponse> {
    return hrisApiClient.post<UpdateResponse>(`${BASE_PATHS[kind]}/${id}/archive`);
  }

  public async restore(kind: CompanyUnitKind, { id, restoreUnitIds, placement }: RestoreUnitInput): Promise<UpdateResponse> {
    // No body at all when nothing is chosen: the backend reads that as "this one alone".
    return hrisApiClient.post<UpdateResponse>(
      `${BASE_PATHS[kind]}/${id}/unarchive`,
      restoreUnitIds?.length || placement ? { restoreUnitIds: restoreUnitIds ?? [], ...placement } : undefined,
    );
  }

  public async remove(kind: CompanyUnitKind, id: string): Promise<void> {
    await hrisApiClient.post<void>(`${BASE_PATHS[kind]}/${id}/delete`);
  }

  /** One of them when `id` is given, the whole list otherwise. */
  public async export(kind: CompanyUnitKind, id: string | null, params: URLSearchParams): Promise<Response> {
    return hrisApiClient.fetch(`${BASE_PATHS[kind]}${id ? `/${id}` : ""}/export?${params}`);
  }

  public async movePeople({ kind, id, targetId }: MovePeopleInput): Promise<void> {
    // Leaving people without a place is said outright: a body that lost its target takes nobody out.
    await hrisApiClient.post<void>(`${BASE_PATHS[kind]}/${id}/move-people`, { targetId, leaveWithout: targetId === null });
  }
}

export const hrisApiPlacementClient = new HrisApiPlacementClient();

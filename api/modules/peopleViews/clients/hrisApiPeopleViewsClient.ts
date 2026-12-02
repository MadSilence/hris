import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { PeopleView, ViewPayload } from "@/models/peopleView";

export type PeopleViewUpsert = { name: string; payload: ViewPayload };

/** The reader's own People views (`/people-views`) — the calendar's shape: list, create, rename / update, reorder, delete. */
class HrisApiPeopleViewsClient {
  private readonly BASE_PATH = "/people-views";

  public list(): Promise<PeopleView[]> {
    return hrisApiClient.get<PeopleView[]>(this.BASE_PATH);
  }

  public create(body: PeopleViewUpsert): Promise<PeopleView> {
    return hrisApiClient.post<PeopleView>(`${this.BASE_PATH}/create`, { name: body.name, payload: body.payload });
  }

  public update(id: string, body: Partial<PeopleViewUpsert>): Promise<PeopleView> {
    return hrisApiClient.patch<PeopleView, Partial<PeopleViewUpsert>>(`${this.BASE_PATH}/${id}`, body);
  }

  /** Puts the caller's views in this order; answers the whole row in its new order. */
  public reorder(ids: string[]): Promise<PeopleView[]> {
    return hrisApiClient.post<PeopleView[]>(`${this.BASE_PATH}/reorder`, { ids });
  }

  public remove(id: string): Promise<void> {
    return hrisApiClient.post<void>(`${this.BASE_PATH}/${id}/delete`);
  }
}

export const hrisApiPeopleViewsClient = new HrisApiPeopleViewsClient();

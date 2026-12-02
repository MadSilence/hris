import {
  hrisApiPeopleViewsClient,
  type PeopleViewUpsert,
} from "@/api/modules/peopleViews/clients/hrisApiPeopleViewsClient";
import type { PeopleView } from "@/models/peopleView";

class HrisApiPeopleViewsService {
  public list(): Promise<PeopleView[]> {
    return hrisApiPeopleViewsClient.list();
  }

  public create(body: PeopleViewUpsert): Promise<PeopleView> {
    return hrisApiPeopleViewsClient.create(body);
  }

  public update(id: string, body: Partial<PeopleViewUpsert>): Promise<PeopleView> {
    return hrisApiPeopleViewsClient.update(id, body);
  }

  public reorder(ids: string[]): Promise<PeopleView[]> {
    return hrisApiPeopleViewsClient.reorder(ids);
  }

  public remove(id: string): Promise<void> {
    return hrisApiPeopleViewsClient.remove(id);
  }
}

export const hrisApiPeopleViewsService = new HrisApiPeopleViewsService();

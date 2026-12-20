import { hrisApiDelegationsClient } from "@/api/modules/delegations/clients";
import type { DelegationsDTO, PersonDelegateDTO } from "@/api/modules/delegations/dto";

export class HrisDelegationsService {
  public async list(): Promise<DelegationsDTO> {
    return hrisApiDelegationsClient.list();
  }

  public async chooseDelegate(delegateUserId: string | null): Promise<DelegationsDTO> {
    return hrisApiDelegationsClient.chooseDelegate(delegateUserId);
  }

  public async ofPerson(userId: string): Promise<PersonDelegateDTO> {
    return hrisApiDelegationsClient.ofPerson(userId);
  }

  public async chooseForPerson(userId: string, delegateUserId: string | null): Promise<PersonDelegateDTO> {
    return hrisApiDelegationsClient.chooseForPerson(userId, delegateUserId);
  }
}

export const hrisDelegationsService = new HrisDelegationsService();

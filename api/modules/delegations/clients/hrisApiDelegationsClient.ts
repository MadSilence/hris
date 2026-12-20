import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { DelegationsDTO, PersonDelegateDTO } from "@/api/modules/delegations/dto";

/** `/me/delegations` — the caller's own approval delegations, and the ones made to them. */
export class HrisApiDelegationsClient {
  private readonly PATH = "/me/delegations";

  public async list(): Promise<DelegationsDTO> {
    return hrisApiClient.get<DelegationsDTO>(this.PATH);
  }

  /** `null` goes back to the line manager. */
  public async chooseDelegate(delegateUserId: string | null): Promise<DelegationsDTO> {
    return hrisApiClient.put<DelegationsDTO, { delegateUserId: string | null }>(`${this.PATH}/delegate`, { delegateUserId });
  }

  public async ofPerson(userId: string): Promise<PersonDelegateDTO> {
    return hrisApiClient.get<PersonDelegateDTO>(`/users/${userId}/approval-delegate`);
  }

  public async chooseForPerson(userId: string, delegateUserId: string | null): Promise<PersonDelegateDTO> {
    return hrisApiClient.put<PersonDelegateDTO, { delegateUserId: string | null }>(
      `/users/${userId}/approval-delegate`, { delegateUserId });
  }
}

export const hrisApiDelegationsClient = new HrisApiDelegationsClient();

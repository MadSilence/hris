import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { ImpersonateResponse, ImpersonateStartRequest, } from "@/api/modules/impersonation/dto";

/**
 * Both calls answer with a `Set-Cookie` carrying a refresh token, so both need the response, not just the body
 * (`postWithResponse`). Dropped, an impersonated session kept the actor's token and silently became the actor on its
 * first renewal.
 */
class HrisApiImpersonationClient {
  private readonly API_AUTH_PATH = "/auth";

  public async start(
    payload: ImpersonateStartRequest
  ): Promise<{ data: ImpersonateResponse; response: Response }> {
    return hrisApiClient.postWithResponse<ImpersonateResponse>(
      this.API_AUTH_PATH + "/impersonate/start",
      payload
    );
  }

  public async stop(): Promise<{ data: ImpersonateResponse; response: Response }> {
    return hrisApiClient.postWithResponse<ImpersonateResponse>(
      this.API_AUTH_PATH + "/impersonate/stop"
    );
  }
}

export const hrisApiImpersonationClient = new HrisApiImpersonationClient();

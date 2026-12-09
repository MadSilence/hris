import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { CompanyState, GoLivePreview, GoLiveStatus, TrialView } from "@/models/demo";

/**
 * The demo company, the trial and going live. Java owns every rule — who may go live
 * (`SETTINGS.BILLING`), what is kept, when anything is erased; this only carries the calls.
 */
class DemoService {
  public async state(): Promise<CompanyState> {
    return hrisApiClient.get<CompanyState>("/company/state");
  }

  /** Where going live stands; null when nobody has asked (Java answers 204). */
  public async goLiveStatus(): Promise<GoLiveStatus | null> {
    const status = await hrisApiClient.get<GoLiveStatus | "" | undefined>("/go-live");
    return status ? status : null;
  }

  public async goLivePreview(): Promise<GoLivePreview> {
    return hrisApiClient.get<GoLivePreview>("/go-live/preview");
  }

  public async requestGoLive(keep: string[]): Promise<GoLiveStatus> {
    return hrisApiClient.post<GoLiveStatus>("/go-live", { keep });
  }

  public async retryGoLive(): Promise<GoLiveStatus> {
    return hrisApiClient.post<GoLiveStatus>("/go-live/retry");
  }

  /** The trial as Settings › Subscription shows it; null outside a trial (Java answers 204). */
  public async trial(): Promise<TrialView | null> {
    const view = await hrisApiClient.get<TrialView | "" | undefined>("/billing/trial");
    return view ? view : null;
  }

  /** The note to the trial's person; it is emailed, the admin as its reply address. */
  public async sendTrialNote(note: string): Promise<TrialView> {
    return hrisApiClient.post<TrialView>("/billing/trial/note", { note });
  }

  /** The one-time token that fills the booking form; null when it is filled by hand. */
  public async trialCallLink(): Promise<string | null> {
    const answer = await hrisApiClient.post<{ prefillToken: string | null }>("/billing/trial/call-link");
    return answer?.prefillToken ?? null;
  }

  /** "Got it" on the days added — for this admin only. */
  public async dismissTrialGrant(grantId: string): Promise<TrialView> {
    return hrisApiClient.post<TrialView>(`/billing/trial/grants/${encodeURIComponent(grantId)}/seen`);
  }
}

export const demoService = new DemoService();

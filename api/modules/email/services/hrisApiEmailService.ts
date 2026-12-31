import { hrisApiEmailClient } from "@/api/modules/email/clients";
import type { PersonEmails, UnsubscribeResult } from "@/models/email";

export class HrisApiEmailService {
  public describeUnsubscribe(token: string): Promise<UnsubscribeResult> {
    return hrisApiEmailClient.describeUnsubscribe(token);
  }

  public unsubscribe(token: string): Promise<UnsubscribeResult> {
    return hrisApiEmailClient.unsubscribe(token);
  }

  public undoUnsubscribe(token: string, categories: string[]): Promise<UnsubscribeResult> {
    return hrisApiEmailClient.undoUnsubscribe(token, categories);
  }

  public personEmails(userId: string): Promise<PersonEmails> {
    return hrisApiEmailClient.personEmails(userId);
  }

  public liftBlock(userId: string): Promise<void> {
    return hrisApiEmailClient.liftBlock(userId);
  }

  public tryAgain(userId: string): Promise<{ lifted: boolean; resent: string | null }> {
    return hrisApiEmailClient.tryAgain(userId);
  }
}

export const hrisApiEmailService = new HrisApiEmailService();

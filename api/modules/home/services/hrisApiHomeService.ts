import { hrisApiHomeClient } from "@/api/modules/home/clients";
import { resolveBackendAssetUrl } from "@/api/modules/users/mappers/userMapper/resolveBackendAssetUrl";
import type { Celebrations, HomeMoments, WhosOut, WhosOutAudience, WhosOutRange } from "@/models/home";

/**
 * Home's reads. Nothing is filtered here — who may be named, and what may be said about them, is Java's answer.
 * The one thing done is the avatar path as a page writes it (relative).
 */
export class HrisApiHomeService {
  public async whosOut(range: WhosOutRange, audience: WhosOutAudience): Promise<WhosOut> {
    const dto = await hrisApiHomeClient.whosOut(range, audience);
    return {
      ...dto,
      people: dto.people.map((person) => ({ ...person, avatarUrl: resolveBackendAssetUrl(person.avatarUrl) })),
    };
  }

  public async celebrations(upcoming: boolean): Promise<Celebrations> {
    const dto = await hrisApiHomeClient.celebrations(upcoming);
    return {
      ...dto,
      items: dto.items.map((item) => ({ ...item, avatarUrl: resolveBackendAssetUrl(item.avatarUrl) })),
    };
  }

  public async moments(): Promise<HomeMoments> {
    const dto = await hrisApiHomeClient.moments();
    return {
      ...dto,
      welcomeBack: dto.welcomeBack && {
        ...dto.welcomeBack,
        joined: dto.welcomeBack.joined.map((person) => ({ ...person, avatarUrl: resolveBackendAssetUrl(person.avatarUrl) })),
      },
    };
  }

  public async welcomedBack(lastDay: string): Promise<void> {
    await hrisApiHomeClient.welcomedBack(lastDay);
  }

  public async toldFirstTimeOff(): Promise<void> {
    await hrisApiHomeClient.toldFirstTimeOff();
  }
}

export const hrisApiHomeService = new HrisApiHomeService();

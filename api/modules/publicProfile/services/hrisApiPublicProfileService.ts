import { hrisApiPublicProfileClient } from "@/api/modules/publicProfile/clients";
import { resolveBackendAssetUrl } from "@/api/modules/users/mappers/userMapper/resolveBackendAssetUrl";
import type { PublicProfile, PublicProfileUpdate } from "@/models/publicProfile";

/** Every face as a page writes it: the backend's `/uploads/…` path, relative. */
const withPhotos = (profile: PublicProfile): PublicProfile => ({
  ...profile,
  avatarUrl: resolveBackendAssetUrl(profile.avatarUrl),
  worksWith: profile.worksWith?.map((team) => ({
    ...team,
    people: team.people.map((p) => ({ ...p, avatarUrl: resolveBackendAssetUrl(p.avatarUrl) })),
  })),
});

/**
 * The seam for the public profile: every transport calls this. Nothing is filtered here — which parts a reader sees
 * and may change is Java's answer.
 */
export class HrisApiPublicProfileService {
  get = async (userId: string): Promise<PublicProfile> => withPhotos(await hrisApiPublicProfileClient.get(userId));
  update = (userId: string, update: PublicProfileUpdate) => hrisApiPublicProfileClient.update(userId, update);
  skills = (q: string | null, limit: number | null) => hrisApiPublicProfileClient.skills(q, limit);
  cities = (q: string | null, limit: number | null) => hrisApiPublicProfileClient.cities(q, limit);
  recording = (userId: string) => hrisApiPublicProfileClient.recording(userId);
  uploadRecording = (userId: string, file: File, durationMs: number) =>
    hrisApiPublicProfileClient.uploadRecording(userId, file, durationMs);
  deleteRecording = (userId: string) => hrisApiPublicProfileClient.deleteRecording(userId);
}

export const hrisApiPublicProfileService = new HrisApiPublicProfileService();

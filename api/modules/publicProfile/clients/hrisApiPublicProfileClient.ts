import { queryString } from "@/lib/queryString";
import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { City, NameRecording, PublicProfile, PublicProfileUpdate, SkillSuggestion } from "@/models/publicProfile";

/** The public profile's backend URLs, one method per endpoint. No logic. */
export class HrisApiPublicProfileClient {
  get = (userId: string) => hrisApiClient.get<PublicProfile>(`/users/${userId}/public-profile`);
  update = (userId: string, update: PublicProfileUpdate) =>
    hrisApiClient.patch<{ id: string }, PublicProfileUpdate>(`/users/${userId}/public-profile`, update);
  skills = (q: string | null, limit: number | null) =>
    hrisApiClient.get<SkillSuggestion[]>(`/skills${queryString({ query: q, limit: limit == null ? null : String(limit) })}`);
  cities = (q: string | null, limit: number | null) =>
    hrisApiClient.get<City[]>(`/cities${queryString({ query: q, limit: limit == null ? null : String(limit) })}`);
  recording = (userId: string): Promise<Response> => hrisApiClient.fetch(`/users/${userId}/name-recording`, "audio/*");
  uploadRecording = (userId: string, file: File, durationMs: number) => {
    const form = new FormData();
    form.append("file", file);
    form.append("durationMs", String(Math.round(durationMs)));
    return hrisApiClient.postForm<NameRecording>(`/users/${userId}/name-recording`, form);
  };
  deleteRecording = (userId: string) => hrisApiClient.post<void>(`/users/${userId}/name-recording/delete`);
}

export const hrisApiPublicProfileClient = new HrisApiPublicProfileClient();

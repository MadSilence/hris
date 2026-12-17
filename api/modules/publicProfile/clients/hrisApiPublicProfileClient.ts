import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { City, NameRecording, PublicProfile, PublicProfileUpdate, SkillSuggestion } from "@/models/publicProfile";

const query = (params: Record<string, string | null | undefined>): string => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) search.set(key, value);
  const text = search.toString();
  return text ? `?${text}` : "";
};

/** The public profile's backend URLs, one method per endpoint. No logic. */
export class HrisApiPublicProfileClient {
  get = (userId: string) => hrisApiClient.get<PublicProfile>(`/users/${userId}/public-profile`);
  update = (userId: string, update: PublicProfileUpdate) =>
    hrisApiClient.patch<{ id: string }, PublicProfileUpdate>(`/users/${userId}/public-profile`, update);
  skills = (q: string | null, limit: number | null) =>
    hrisApiClient.get<SkillSuggestion[]>(`/skills${query({ query: q, limit: limit == null ? null : String(limit) })}`);
  cities = (q: string | null, limit: number | null) =>
    hrisApiClient.get<City[]>(`/cities${query({ query: q, limit: limit == null ? null : String(limit) })}`);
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

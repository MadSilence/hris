import { isLanguageLevel, type LanguageLevel, type PublicProfile, type PublicProfilePart, type PublicProfileUpdate } from "@/models/publicProfile";
import { linkForField, normalizeLink, normalizeLinkedin } from "./links";
import { skillKey } from "./skills";

/** A skill tag as edited: one of the company's list by id, or a new one by name only. */
export type SkillTag = { id: string | null; name: string };

/** A row of Speaks as edited; a row with either menu still on "Pick one" is not saved. */
export type LanguageRow = { key: string; language: string | null; level: LanguageLevel | null };

/** `saved` is the address as stored: the field shows it shortened, and an untouched row must go back as it was. */
export type LinkRow = { key: string; value: string; saved?: string };

export type BasedInDraft =
  | { kind: "NONE" }
  | { kind: "NOMAD" }
  /** `cityId` null: a place typed by hand somewhere else, kept as it was until another is picked. */
  | { kind: "CITY"; cityId: string | null; city: string; country?: string | null; timeZone?: string | null };

export type RecordingDraft =
  | { kind: "kept" }
  | { kind: "none" }
  | { kind: "new"; blob: Blob; durationMs: number; contentType: string };

export type PublicProfileDraft = {
  about: string;
  /** A code (SHE, HE, THEY) or the person's own words; "" for none. */
  pronouns: string;
  basedIn: BasedInDraft;
  /** As the field shows it — without its scheme. */
  linkedin: string;
  links: LinkRow[];
  skills: SkillTag[];
  languages: LanguageRow[];
  showBirthday: boolean;
  recording: RecordingDraft;
};

let rowSeq = 0;
/** A key for a row that lives only in the draft. */
export const rowKey = (): string => `row-${++rowSeq}`;

export function draftOf(profile: PublicProfile): PublicProfileDraft {
  const basedIn: BasedInDraft = profile.basedIn?.nomad
    ? { kind: "NOMAD" }
    : profile.basedIn?.city
      ? {
          kind: "CITY",
          cityId: profile.basedIn.cityId ?? null,
          city: profile.basedIn.city,
          country: profile.basedIn.country,
          timeZone: profile.timeZone,
        }
      : { kind: "NONE" };
  return {
    about: profile.about ?? "",
    pronouns: profile.pronouns ?? "",
    basedIn,
    linkedin: linkForField(profile.linkedin),
    links: (profile.links ?? []).map((value) => ({ key: rowKey(), value: linkForField(value), saved: value })),
    skills: (profile.skills ?? []).map((s) => ({ id: s.id, name: s.name })),
    languages: (profile.languages ?? []).map((l) => ({
      key: rowKey(),
      language: l.language,
      level: isLanguageLevel(l.level) ? l.level : null,
    })),
    showBirthday: profile.showBirthday ?? true,
    recording: profile.nameRecording ? { kind: "kept" } : { kind: "none" },
  };
}

const sameList = (a: string[], b: string[]) => a.length === b.length && a.every((v, i) => v === b[i]);

const linksOf = (rows: LinkRow[]): string[] =>
  rows.map((r) => (r.saved && r.value === linkForField(r.saved) ? r.saved : normalizeLink(r.value))).filter(Boolean);

const languagesOf = (rows: LanguageRow[]) =>
  rows.filter((r) => r.language && r.level).map((r) => ({ language: r.language!, level: r.level! }));

const skillKeys = (tags: SkillTag[]) => tags.map((t) => (t.id ? `id:${t.id}` : `new:${skillKey(t.name)}`));

const basedInKey = (b: BasedInDraft) => (b.kind === "CITY" ? `CITY:${b.cityId ?? `hand:${b.city}`}` : b.kind);

/** The parts that differ from what was loaded — each is one of the pill's "N changes". */
export function changedParts(draft: PublicProfileDraft, initial: PublicProfileDraft): PublicProfilePart[] {
  const parts: PublicProfilePart[] = [];
  if (draft.about.trim() !== initial.about.trim()) parts.push("about");
  if (draft.pronouns.trim() !== initial.pronouns.trim()) parts.push("pronouns");
  if (basedInKey(draft.basedIn) !== basedInKey(initial.basedIn)) parts.push("basedIn");
  if (normalizeLinkedin(draft.linkedin) !== normalizeLinkedin(initial.linkedin)) parts.push("linkedin");
  if (!sameList(linksOf(draft.links), linksOf(initial.links))) parts.push("links");
  if (!sameList(skillKeys(draft.skills), skillKeys(initial.skills))) parts.push("skills");
  const langs = (rows: LanguageRow[]) => languagesOf(rows).map((l) => `${l.language}|${l.level}`);
  if (!sameList(langs(draft.languages), langs(initial.languages))) parts.push("languages");
  if (draft.showBirthday !== initial.showBirthday) parts.push("showBirthday");
  if (draft.recording.kind !== initial.recording.kind) parts.push("nameRecording");
  return parts;
}

/**
 * The PATCH for the parts that changed — every other part is left out, so the server leaves it alone. A cleared part
 * goes as `""` or `[]`; the recording is its own request and never here.
 */
export function updateOf(draft: PublicProfileDraft, initial: PublicProfileDraft): PublicProfileUpdate {
  const changed = new Set(changedParts(draft, initial));
  const update: PublicProfileUpdate = {};
  if (changed.has("about")) update.about = draft.about.trim();
  if (changed.has("pronouns")) update.pronouns = draft.pronouns.trim();
  if (changed.has("basedIn")) {
    const b = draft.basedIn;
    update.basedIn = b.kind === "CITY" ? { kind: "CITY", cityId: b.cityId } : { kind: b.kind };
  }
  if (changed.has("linkedin")) update.linkedin = normalizeLinkedin(draft.linkedin);
  if (changed.has("links")) update.links = linksOf(draft.links);
  if (changed.has("skills")) {
    update.skills = {
      ids: draft.skills.filter((s) => s.id).map((s) => s.id!),
      newNames: draft.skills.filter((s) => !s.id).map((s) => s.name.trim()),
    };
  }
  if (changed.has("languages")) update.languages = languagesOf(draft.languages);
  if (changed.has("showBirthday")) update.showBirthday = draft.showBirthday;
  return update;
}

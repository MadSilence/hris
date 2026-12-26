import type { PublicProfile } from "@/models/publicProfile";
import { changedParts, draftOf, updateOf, type PublicProfileDraft } from "./draft";

const profile = (over: Partial<PublicProfile> = {}): PublicProfile => ({
  id: "u1",
  about: "Designs the forms people fill in.",
  pronouns: "SHE",
  basedIn: { nomad: false, cityId: "c-vilnius", city: "Vilnius", country: "Lithuania", countryCode: "LT" },
  timeZone: "Europe/Vilnius",
  linkedin: "https://www.linkedin.com/in/katewilson",
  links: ["https://dribbble.com/kate"],
  skills: [
    { id: "s-figma", name: "Figma" },
    { id: "s-research", name: "User research" },
  ],
  languages: [{ language: "English", level: "NATIVE_OR_BILINGUAL" }],
  showBirthday: true,
  nameRecording: { contentType: "audio/webm", durationMs: 2100 },
  editable: ["about", "pronouns", "basedIn", "linkedin", "links", "skills", "languages", "showBirthday", "nameRecording"],
  canAddSkills: true,
  ...over,
});

const edit = (change: (d: PublicProfileDraft) => PublicProfileDraft, from: PublicProfile = profile()) => {
  const initial = draftOf(from);
  const draft = change(draftOf(from));
  return { initial, draft };
};

describe("the public profile's PATCH body", () => {
  it("is empty when nothing changed, so Save leaves every part alone", () => {
    const { initial, draft } = edit((d) => d);
    expect(changedParts(draft, initial)).toEqual([]);
    expect(updateOf(draft, initial)).toEqual({});
  });

  it("sends only the parts that changed", () => {
    const { initial, draft } = edit((d) => ({ ...d, about: "Draws the forms people fill in." }));
    expect(updateOf(draft, initial)).toEqual({ about: "Draws the forms people fill in." });
  });

  it("sends a kept skill by id and a new one by name only", () => {
    const { initial, draft } = edit((d) => ({
      ...d,
      skills: [d.skills[0]!, { id: null, name: " Service design " }],
    }));
    expect(updateOf(draft, initial)).toEqual({ skills: { ids: ["s-figma"], newNames: ["Service design"] } });
  });

  it("clears with an empty value: no about, no pronouns, no place, no links, no skills, no languages", () => {
    const { initial, draft } = edit((d) => ({
      ...d,
      about: "  ",
      pronouns: "",
      basedIn: { kind: "NONE" },
      linkedin: "",
      links: [],
      skills: [],
      languages: [],
    }));
    expect(updateOf(draft, initial)).toEqual({
      about: "",
      pronouns: "",
      basedIn: { kind: "NONE" },
      linkedin: "",
      links: [],
      skills: { ids: [], newNames: [] },
      languages: [],
    });
  });

  it("writes links as addresses, and a bare LinkedIn handle as the profile's address", () => {
    const { initial, draft } = edit(
      (d) => ({ ...d, linkedin: "katewilson", links: [{ key: "k", value: "behance.net/kate" }] }),
      profile({ linkedin: null, links: [] }),
    );
    expect(updateOf(draft, initial)).toEqual({
      linkedin: "https://www.linkedin.com/in/katewilson",
      links: ["https://behance.net/kate"],
    });
  });

  it("sends the links nobody touched exactly as they were stored", () => {
    const stored = ["http://old.example/", "https://www.foo.com"];
    const { initial, draft } = edit(
      (d) => ({ ...d, links: [...d.links, { key: "k", value: "behance.net/kate" }] }),
      profile({ links: stored }),
    );
    expect(updateOf(draft, initial)).toEqual({ links: [...stored, "https://behance.net/kate"] });
    expect(updateOf({ ...initial, links: initial.links.map((r) => ({ ...r, value: "new.example" })) }, initial))
      .toEqual({ links: ["https://new.example", "https://new.example"] });
  });

  it("leaves a language row still on Pick one out, and counts it as no change", () => {
    const { initial, draft } = edit((d) => ({
      ...d,
      languages: [...d.languages, { key: "new", language: "Lithuanian", level: null }],
    }));
    expect(changedParts(draft, initial)).toEqual([]);
    expect(updateOf(draft, initial)).toEqual({});
  });

  it("sends Nomad and a picked city by kind", () => {
    const nomad = edit((d) => ({ ...d, basedIn: { kind: "NOMAD" } }));
    expect(updateOf(nomad.draft, nomad.initial)).toEqual({ basedIn: { kind: "NOMAD" } });
    const city = edit((d) => ({ ...d, basedIn: { kind: "CITY", cityId: "c-riga", city: "Riga" } }));
    expect(updateOf(city.draft, city.initial)).toEqual({ basedIn: { kind: "CITY", cityId: "c-riga" } });
  });

  it("counts a removed recording as a change but never puts it in the PATCH", () => {
    const { initial, draft } = edit((d) => ({ ...d, recording: { kind: "none" } }));
    expect(changedParts(draft, initial)).toEqual(["nameRecording"]);
    expect(updateOf(draft, initial)).toEqual({});
  });

  it("maps the birthday switch", () => {
    const { initial, draft } = edit((d) => ({ ...d, showBirthday: false }));
    expect(updateOf(draft, initial)).toEqual({ showBirthday: false });
  });
});

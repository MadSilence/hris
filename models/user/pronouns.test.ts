import type { useTranslations } from "next-intl";
import { translatorFor } from "@/test/nextIntl";
import { formatPronouns, isPronouns, PRONOUNS, pronounsBesideName, pronounSelect } from "./pronouns";

const tCommon = translatorFor("common") as unknown as ReturnType<typeof useTranslations<"common">>;
const tNotes = translatorFor("notes") as unknown as (key: string, values: Record<string, string>) => string;

describe("pronouns", () => {
  it("names every code the backend sends (FieldRegistry.PRONOUN_OPTIONS)", () => {
    expect(PRONOUNS).toEqual(["SHE", "HE", "THEY", "UNDISCLOSED", "OTHER"]);
    expect(PRONOUNS.map((p) => formatPronouns(tCommon, p))).toEqual(["she/her", "he/him", "they/them", "Prefer not to say", "Other"]);
    expect(isPronouns("ZE")).toBe(false);
    expect(formatPronouns(tCommon, "ZE")).toBe("ZE");
  });

  it("writes only real pronouns beside a name", () => {
    expect([...PRONOUNS, null].map((p) => pronounsBesideName(tCommon, p))).toEqual(["she/her", "he/him", "they/them", "", "", ""]);
  });

  it("reads they, no pronoun named and not set alike — “They’ll” when unset", () => {
    expect(pronounSelect("UNDISCLOSED")).toBe("other");
    expect(pronounSelect("OTHER")).toBe("other");
    expect(pronounSelect("SHE")).toBe("she");
    expect(pronounSelect("HE")).toBe("he");
    expect(pronounSelect("THEY")).toBe("other");
    expect(pronounSelect(null)).toBe("other");
    expect(pronounSelect(undefined)).toBe("other");
  });

  it("makes the Notes line follow the chosen person's pronouns", () => {
    const line = (pronouns: string | null) =>
      tNotes("task.cannotSee", { name: "Anna", person: "Ben Cole", pronoun: pronounSelect(pronouns) });
    expect(line("SHE")).toBe("Anna can’t see notes about Ben Cole. She’ll see the task, not the note.");
    expect(line("HE")).toBe("Anna can’t see notes about Ben Cole. He’ll see the task, not the note.");
    expect(line(null)).toBe("Anna can’t see notes about Ben Cole. They’ll see the task, not the note.");
  });
});

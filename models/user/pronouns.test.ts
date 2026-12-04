import type { useTranslations } from "next-intl";
import { translatorFor } from "@/test/nextIntl";
import { formatPronouns, isPronouns, PRONOUNS, pronounSelect } from "./pronouns";

const tCommon = translatorFor("common") as unknown as ReturnType<typeof useTranslations<"common">>;
const tNotes = translatorFor("notes") as unknown as (key: string, values: Record<string, string>) => string;

describe("pronouns (P6, 2026-12-03)", () => {
  it("names every code the backend sends (FieldRegistry.PRONOUN_OPTIONS)", () => {
    expect(PRONOUNS).toEqual(["SHE", "HE", "THEY"]);
    expect(PRONOUNS.map((p) => formatPronouns(tCommon, p))).toEqual(["she/her", "he/him", "they/them"]);
    expect(isPronouns("ZE")).toBe(false);
    expect(formatPronouns(tCommon, "ZE")).toBe("ZE");
  });

  it("reads they and not set alike — “They’ll” when unset", () => {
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

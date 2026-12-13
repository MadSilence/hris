/**
 * In Russian a flow and an agent are both masculine nouns, so a word about either agrees in the masculine; a feminine
 * ending left in the catalogue reads as a wrong agreement.
 */
import ru from "@/messages/ru";

type Tree = { [key: string]: string | Tree };

const messages = (tree: Tree): string[] =>
  Object.values(tree).flatMap((value) => (typeof value === "string" ? [value] : messages(value)));

const areas = ["automations", "automationsList", "automationsEditor", "automationsRuns", "automationsSettings"] as const;

describe("Russian words about flows and agents", () => {
  it.each(areas)("%s never says «автоматизация»", (area) => {
    expect(messages(ru[area] as Tree).filter((m) => /Автоматизац|автоматизац/.test(m))).toEqual([]);
  });

  it("a flow's state and a failed run agree in the masculine", () => {
    expect(ru.automations?.status?.ACTIVE).toBe("Включён");
    expect(ru.automationsList?.toast?.turnedOff).toBe("Сценарий приостановлен");
    expect(ru.home?.waitingOnYou?.didntRun).toBe("не сработал");
  });
});

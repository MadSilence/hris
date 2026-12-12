/**
 * A flow is «сценарий» and an agent «агент» — both masculine — so a word about one of them agrees in the masculine.
 * The older word «автоматизация» was feminine and left its endings behind.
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

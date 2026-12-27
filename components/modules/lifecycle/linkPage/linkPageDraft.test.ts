import type { LinkPage, LinkPageShownPerson, ProcessLinkPage } from "@/models/lifecycle";
import { chipOf, draftOfProcess, draftOfTemplate, EMPTY_PAGE, MESSAGE_MAX, pageOf, problemsOf, withDay, withMeet } from "./linkPageDraft";

const page: LinkPage = {
  welcome: { on: true, text: "Hi {firstName}, see you in {office}", signedBy: { role: "LINE_MANAGER" } },
  firstDay: { on: true, rows: [{ time: "09:30", what: "Come to the office", where: null }] },
  meet: { on: true, people: [{ role: "LINE_MANAGER" }, { role: "TEAMMATES" }] },
};
const person = (id: string, entry: number, role: LinkPageShownPerson["role"]): LinkPageShownPerson => ({
  id, name: id, avatarUrl: null, entry, role, jobTitle: null,
});
const running: ProcessLinkPage = {
  page,
  text: "Hi Anna, see you in {office}",
  emptyFields: ["office"],
  signedBy: null,
  people: [person("peter", 0, "LINE_MANAGER"), person("kate", 1, "TEAMMATES"), person("john", 1, "TEAMMATES")],
};

describe("linkPageDraft", () => {
  it("sends an untouched page back as it was stored, for a template and for a process", () => {
    const template = draftOfTemplate({ page });
    expect(pageOf(template, template, page)).toEqual(page);
    const process = draftOfProcess(running);
    expect(process.text).toBe("Hi Anna, see you in {office}");
    expect(pageOf(process, process, page)).toEqual(page);
  });

  it("keeps the text of a process once it was edited there", () => {
    const first = draftOfProcess(running);
    expect(pageOf({ ...first, text: " Hi Anna! " }, first, page).welcome.text).toBe("Hi Anna!");
  });

  it("turns teammates into the people who are left once one of them is taken off", () => {
    const first = draftOfProcess(running);
    const without = { ...first, chips: first.chips.filter((c) => c.shown?.id !== "kate") };
    expect(pageOf(without, first, page).meet.people).toEqual([{ role: "LINE_MANAGER" }, { role: "PERSON", userId: "john" }]);
  });

  it("adds a picked person after the lines that are there", () => {
    const first = draftOfTemplate({ page });
    const added = { ...first, chips: [...first.chips, chipOf({ role: "PERSON", userId: "olivia" })] };
    expect(pageOf(added, first, page).meet.people.at(-1)).toEqual({ role: "PERSON", userId: "olivia" });
  });

  it("asks only for what is switched on", () => {
    const off = draftOfTemplate({ page: EMPTY_PAGE });
    expect(problemsOf(off, 0)).toEqual({ message: null, rows: {}, plan: false, people: false });
    const on = withDay({ ...off, welcomeOn: true }, true);
    expect(problemsOf(on, 0).message).toBe("empty");
    expect(problemsOf({ ...on, text: "x" }, MESSAGE_MAX + 1).message).toBe("long");
    expect(Object.values(problemsOf(on, 0).rows)).toEqual(["what"]);
    expect(problemsOf({ ...on, rows: [] }, 0).plan).toBe(true);
    expect(problemsOf({ ...withMeet(off, true), chips: [] }, 0).people).toBe(true);
  });

  it("starts a part switched on for the first time with something in it, and leaves what was there", () => {
    const off = draftOfTemplate({ page: EMPTY_PAGE });
    expect(withDay(off, true).rows).toHaveLength(1);
    expect(withMeet(off, true).chips.map((c) => c.who.role)).toEqual(["LINE_MANAGER", "MENTOR", "TEAM_LEAD", "TEAMMATES"]);
    const kept = draftOfTemplate({ page });
    expect(withDay(withDay(kept, false), true).rows).toEqual(kept.rows);
  });
});

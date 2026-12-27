import type { EffectiveAccess } from "@/models/access";
import { matchSearchActions, mayRunSearchAction } from "./searchActions";

const actions = [
  { id: "requestTimeOff", label: "Request time off" },
  { id: "myTimeOff", label: "My time off" },
  { id: "addPerson", label: "Add person" },
  { id: "addTask", label: "Add task" },
];

const access = (permissions: EffectiveAccess["permissions"]): EffectiveAccess => ({
  systemOwner: false, admin: false, permissions, fields: {}, moduleSummary: {}, accessHash: "h",
});

describe("search actions", () => {
  it("matches the words of an action's name", () => {
    expect(matchSearchActions(actions, "time off").map((a) => a.id)).toEqual(["requestTimeOff", "myTimeOff"]);
    expect(matchSearchActions(actions, "add").map((a) => a.id)).toEqual(["addPerson", "addTask"]);
    expect(matchSearchActions(actions, "off req").map((a) => a.id)).toEqual(["requestTimeOff"]);
    expect(matchSearchActions(actions, "addx")).toEqual([]);
    expect(matchSearchActions(actions, "  ")).toEqual([]);
  });

  it("offers an action only with the right its button asks for", () => {
    const employee = access({ "PEOPLE.TIME_OFF": { EDIT: ["SELF"] } });
    expect(mayRunSearchAction("requestTimeOff", employee, { hasLeaveBalance: true })).toBe(true);
    expect(mayRunSearchAction("requestTimeOff", employee, { hasLeaveBalance: false })).toBe(false);
    expect(mayRunSearchAction("myTimeOff", employee, { hasLeaveBalance: false })).toBe(false);
    expect(mayRunSearchAction("myTimeOff", access({ "PEOPLE.TIME_OFF": { VIEW: ["SELF"] } }), { hasLeaveBalance: false })).toBe(true);
    expect(mayRunSearchAction("addPerson", employee, { hasLeaveBalance: true })).toBe(false);
    expect(mayRunSearchAction("addTask", employee, { hasLeaveBalance: true })).toBe(true);
  });
});

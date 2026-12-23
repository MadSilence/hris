import { mandatoryKind, whyNotByHand } from "./roleTraits";

const role = (over: Partial<Record<"systemOwner" | "isDefault" | "isAdmin" | "isManager" | "isTeamLead" | "archived", boolean>> = {}) => ({
  systemOwner: false, isDefault: false, isAdmin: false, isManager: false, isTeamLead: false, archived: false, ...over,
});

describe("whyNotByHand", () => {
  it("never lets anybody tick the default role or Manager", () => {
    expect(whyNotByHand(role({ isDefault: true }), { readerIsOwner: true, held: true })).toBe("default");
    expect(whyNotByHand(role({ isManager: true }), { readerIsOwner: true, held: false })).toBe("manager");
    expect(whyNotByHand(role({ isTeamLead: true }), { readerIsOwner: true, held: false })).toBe("teamLead");
  });

  it("leaves System Owner to an owner", () => {
    expect(whyNotByHand(role({ systemOwner: true }), { readerIsOwner: false, held: true })).toBe("owner");
    expect(whyNotByHand(role({ systemOwner: true }), { readerIsOwner: true, held: false })).toBeNull();
  });

  it("takes an archived role off but never gives it", () => {
    expect(whyNotByHand(role({ archived: true }), { readerIsOwner: true, held: true })).toBeNull();
    expect(whyNotByHand(role({ archived: true }), { readerIsOwner: true, held: false })).toBe("archived");
  });

  it("lets Admin and an ordinary role be given", () => {
    expect(whyNotByHand(role({ isAdmin: true }), { readerIsOwner: false, held: false })).toBeNull();
    expect(whyNotByHand(role(), { readerIsOwner: false, held: false })).toBeNull();
  });
});

describe("mandatoryKind", () => {
  it("names all four mandatory roles and nothing else", () => {
    expect(mandatoryKind(role({ systemOwner: true }))).toBe("systemOwner");
    expect(mandatoryKind(role({ isAdmin: true }))).toBe("admin");
    expect(mandatoryKind(role({ isManager: true }))).toBe("manager");
    expect(mandatoryKind(role({ isTeamLead: true }))).toBe("teamLead");
    expect(mandatoryKind(role({ isDefault: true }))).toBe("default");
    expect(mandatoryKind(role())).toBeNull();
  });
});

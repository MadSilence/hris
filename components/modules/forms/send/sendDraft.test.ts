import type { FilterDTO } from "@/models/user/fields";
import { audienceOf, buildSendRequest, emptyDraft, filterLabel, firstNameOf, MESSAGE_MAX, sendProblem, type SendDraft } from "./sendDraft";

const office: FilterDTO = { field: "sys:office", op: "eq", value: "berlin" } as FilterDTO;

const draft = (over: Partial<SendDraft> = {}): SendDraft => ({ ...emptyDraft(), ...over });

describe("emptyDraft", () => {
  it("starts with nobody, or with the person the window was opened for", () => {
    expect(emptyDraft().userIds).toEqual([]);
    expect(emptyDraft({ id: "u1" }).userIds).toEqual(["u1"]);
  });
});

describe("buildSendRequest", () => {
  it("sends Everyone alone, dropping people and filters beside it", () => {
    const req = buildSendRequest(draft({ everyone: true, userIds: ["u1"], filters: [office] }), "Berlin");
    expect(req.to).toEqual({ everyone: true, userIds: [], filters: [], label: null });
  });

  it("keeps people and a filter together, with the filter's words as the label", () => {
    const req = buildSendRequest(draft({ userIds: ["u1"], filters: [office] }), "Berlin");
    expect(req.to).toEqual({ everyone: false, userIds: ["u1"], filters: [office], label: "Berlin" });
  });

  it("sends no label for people alone", () => {
    expect(buildSendRequest(draft({ userIds: ["u1"] }), "Berlin").to.label).toBeNull();
  });

  it("turns an empty due date and a blank message into null, and trims the message", () => {
    expect(buildSendRequest(draft({ userIds: ["u1"], message: "   " }), null)).toMatchObject({ dueOn: null, message: null, anonymous: false });
    expect(buildSendRequest(draft({ userIds: ["u1"], dueOn: "2026-12-18", message: " Hi all ", anonymous: true }), null)).toMatchObject({
      dueOn: "2026-12-18",
      message: "Hi all",
      anonymous: true,
    });
  });
});

describe("sendProblem", () => {
  const today = "2026-12-14";
  it("asks for at least one person first", () => {
    expect(sendProblem(draft({ dueOn: "2026-01-01" }), today)).toBe("nobody");
  });
  it("refuses a day before today, takes today", () => {
    expect(sendProblem(draft({ userIds: ["u1"], dueOn: "2026-12-13" }), today)).toBe("pastDue");
    expect(sendProblem(draft({ userIds: ["u1"], dueOn: today }), today)).toBeNull();
  });
  it("refuses a message past the server's limit", () => {
    expect(sendProblem(draft({ everyone: true, message: "x".repeat(MESSAGE_MAX + 1) }), today)).toBe("messageTooLong");
    expect(sendProblem(draft({ everyone: true, message: "x".repeat(MESSAGE_MAX) }), today)).toBeNull();
  });
  it("counts a filter alone as somebody", () => {
    expect(sendProblem(draft({ filters: [office] }), today)).toBeNull();
  });
});

describe("audienceOf / filterLabel / firstNameOf", () => {
  it("joins the chips' words and skips the ones still loading", () => {
    expect(filterLabel(["Berlin", "…", "", undefined, "Engineering"])).toBe("Berlin, Engineering");
    expect(filterLabel(["…"])).toBeNull();
  });
  it("keeps the label only while a filter is chosen", () => {
    expect(audienceOf({ everyone: false, userIds: [], filters: [] }, "Berlin").label).toBeNull();
  });
  it("takes the first word of a full name", () => {
    expect(firstNameOf({ name: "Anna Smith" })).toBe("Anna");
    expect(firstNameOf({ name: " " })).toBeNull();
    expect(firstNameOf(null)).toBeNull();
  });
});

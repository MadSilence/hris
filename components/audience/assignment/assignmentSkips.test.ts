import {
  describeSkips,
  skipCountLines,
  skipReasonText,
} from "./assignmentSkips";
import { translatorFor } from "@/test/nextIntl";
import type { AccessTranslator } from "@/components/audience/accessTranslator";
import type {
  AssignmentSkippedUser,
} from "@/api/modules/assignments/dto/AssignmentDTO";

const t = translatorFor("access") as unknown as AccessTranslator;

const skipped = (
  overrides: Partial<AssignmentSkippedUser> = {},
): AssignmentSkippedUser => ({
  userId: "u-1",
  firstName: "Nikita",
  lastName: "Orlov",
  email: "nikita@example.com",
  reason: "USER_ARCHIVED",
  ...overrides,
});

describe("skipReasonText", () => {
  it("has words for every reason the engine can return", () => {
    expect(skipReasonText("DUPLICATE", t)).toBe("already there");
    expect(skipReasonText("USER_ARCHIVED", t)).toBe("archived");
    expect(skipReasonText("USER_NOT_FOUND", t)).toBe("no longer exists");
    expect(skipReasonText("INVALID_TARGET", t)).toBe("cannot be assigned here");
    expect(skipReasonText("DOMAIN_ERROR", t)).toBe("rejected by the system");
    expect(skipReasonText("HAND_OVERRIDE", t)).toBe("set by hand to something else");
    expect(skipReasonText("RULE_CONFLICT", t)).toBe("another rule sets this for them");
  });
});

describe("skipCountLines", () => {
  it("counts the people of each reason, largest first, and leaves out a reason nobody has", () => {
    expect(skipCountLines({ DUPLICATE: 1, RULE_CONFLICT: 3, USER_ARCHIVED: 0 }, t).map((l) => l.text)).toEqual([
      "3 people — another rule sets this for them",
      "1 person — already there",
    ]);
  });

  it("is empty when nothing would be skipped", () => {
    expect(skipCountLines({}, t)).toEqual([]);
    expect(skipCountLines(null, t)).toEqual([]);
  });
});

describe("describeSkips", () => {
  it("names the person when there is only one", () => {
    expect(describeSkips([skipped()], t)).toBe("Nikita Orlov was not added — archived.");
  });

  it("falls back to the email when there is no name", () => {
    expect(describeSkips([skipped({ firstName: "", lastName: "" })], t)).toContain(
      "nikita@example.com",
    );
  });

  it("counts by reason once there are several", () => {
    const message = describeSkips([
      skipped({ userId: "u-1", reason: "DUPLICATE" }),
      skipped({ userId: "u-2", reason: "DUPLICATE" }),
      skipped({ userId: "u-3", reason: "USER_ARCHIVED" }),
    ], t);

    expect(message).toBe("3 people were not added: 2 already there, 1 archived.");
  });

  it("says nothing when nothing was skipped", () => {
    expect(describeSkips([], t)).toBeNull();
  });
});

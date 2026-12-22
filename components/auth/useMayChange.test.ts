import { renderHook } from "@testing-library/react";
import { useMayChange } from "./useMayChange";

let mockActions: string[];
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: (_: string, action: string) => mockActions.includes(action) }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ userId: "me" }) }));

const may = (actions: string[], maker: string | null) => {
  mockActions = actions;
  return renderHook(() => useMayChange("FORMS.FORM")).result.current(maker);
};

it("gives one's own with EDIT and anybody's with MANAGE", () => {
  expect(may(["VIEW"], "me")).toBe(false);
  expect(may(["VIEW", "EDIT"], "me")).toBe(true);
  expect(may(["VIEW", "EDIT"], "somebody")).toBe(false);
  expect(may(["VIEW", "EDIT", "MANAGE"], "somebody")).toBe(true);
});

it("counts a thing nobody made as somebody else's", () => {
  expect(may(["VIEW", "EDIT"], null)).toBe(false);
  expect(may(["VIEW", "EDIT", "MANAGE"], null)).toBe(true);
});

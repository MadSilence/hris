import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ProfileMenu } from "./HomeHeader";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
const allowed = new Set<string>();
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: (resource: string) => allowed.has(resource) }));
let attendanceTracked = true;
jest.mock("@/components/modules/userSettings/hooks", () => ({ useUserSettings: () => ({ data: { attendanceTracked } }) }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({
  useCurrentUser: () => ({ user: { firstName: "Ann", lastName: "Lee" }, userId: "u1" }),
}));
jest.mock("@/components/modules/auth/hooks/useSignOut", () => ({ useSignOut: () => jest.fn() }));

const open = async () => {
  render(<ProfileMenu style="LIGHT" />);
  await userEvent.click(screen.getByRole("button", { name: "My profile menu" }));
  return screen.findAllByRole("menuitem");
};

beforeEach(() => {
  allowed.clear();
  attendanceTracked = true;
});

describe("Home's My profile menu", () => {
  it("is the sidebar's account menu: no My documents", async () => {
    ["PEOPLE.TIME_OFF", "PEOPLE.ATTENDANCE", "PEOPLE.DOCUMENTS"].forEach((r) => allowed.add(r));
    const items = await open();
    expect(items.map((i) => i.textContent)).toEqual(["My profile", "My time off", "My attendance", "My preferences", "Log out"]);
  });

  it("leaves My attendance out for a person whose hours are not counted", async () => {
    ["PEOPLE.TIME_OFF", "PEOPLE.ATTENDANCE"].forEach((r) => allowed.add(r));
    attendanceTracked = false;
    const items = await open();
    expect(items.map((i) => i.textContent)).toEqual(["My profile", "My time off", "My preferences", "Log out"]);
  });
});

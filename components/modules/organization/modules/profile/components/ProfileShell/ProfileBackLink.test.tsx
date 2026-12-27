import { render, screen } from "@testing-library/react";
import { ProfileBackLink } from "./ProfileBackLink";

const KATE = "11111111-1111-1111-1111-111111111111";
const MARY = "22222222-2222-2222-2222-222222222222";
let mockPathname = `/organization/people/${KATE}/personal`;
jest.mock("next/navigation", () => ({ usePathname: () => mockPathname }));

const cameFrom = (url: string | null, label = "") => {
  window.sessionStorage.setItem("hris_back_trail", JSON.stringify(url ? [{ url, label, scroll: 0 }] : []));
  render(<ProfileBackLink userId={KATE} />);
  return screen.getByRole("link");
};

describe("ProfileBackLink", () => {
  beforeEach(() => {
    mockPathname = `/organization/people/${KATE}/personal`;
  });

  it.each([["/dashboard", "Home"], ["/inbox", "Inbox"], [null, ""]])("says Organization when the profile was opened from %s", (url, label) => {
    const link = cameFrom(url, label);
    expect(link).toHaveTextContent("Organization");
    expect(link).toHaveAttribute("href", "/organization/people");
  });

  it("returns to the list as it was left", () => {
    expect(cameFrom("/organization/chart?view=teams", "Chart")).toHaveAttribute("href", "/organization/chart?view=teams");
  });

  it("names the person whose profile led here", () => {
    const link = cameFrom(`/organization/people/${MARY}/personal`, "Mary Johnson");
    expect(link).toHaveTextContent("Mary Johnson");
  });

  it("returns to Attendance from the tab opened there, and to the Organization from any other", () => {
    mockPathname = `/organization/people/${KATE}/attendance`;
    expect(cameFrom("/attendance?tab=week", "Attendance")).toHaveTextContent("Attendance");
  });
});

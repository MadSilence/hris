import { fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";

import { ProfileEditGuardProvider, useProfileEditGuard } from "./ProfileEditGuard";

const push = jest.fn();
jest.mock("next/navigation", () => ({
  usePathname: () => "/organization/people/u1/personal",
  useRouter: () => ({ push }),
}));

/** A section with a draft, and a link elsewhere in the profile — a tab, or the header's next leave (B10). */
function Profile({ dirty }: { dirty: boolean }) {
  const { setDirty, guardLink } = useProfileEditGuard();
  React.useEffect(() => setDirty(dirty), [dirty, setDirty]);
  const href = "/organization/people/u1/time-off";
  return (
    <a href={href} onClick={(e) => guardLink(e, href)}>
      Next leave
    </a>
  );
}

describe("ProfileEditGuard", () => {
  beforeEach(() => push.mockReset());

  it("asks before a link leaves an unsaved draft, and follows it once the reader agrees", () => {
    render(
      <ProfileEditGuardProvider>
        <Profile dirty />
      </ProfileEditGuardProvider>,
    );

    // `fireEvent` answers false when the click was prevented.
    expect(fireEvent.click(screen.getByText("Next leave"))).toBe(false);
    expect(screen.getByText("Leave without saving?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Leave without saving" }));
    expect(push).toHaveBeenCalledWith("/organization/people/u1/time-off");
  });

  it("lets the link through when nothing is unsaved", () => {
    render(
      <ProfileEditGuardProvider>
        <Profile dirty={false} />
      </ProfileEditGuardProvider>,
    );

    expect(fireEvent.click(screen.getByText("Next leave"))).toBe(true);
    expect(screen.queryByText("Leave without saving?")).not.toBeInTheDocument();
  });

  it("does nothing outside a profile", () => {
    render(<Profile dirty />);
    expect(fireEvent.click(screen.getByText("Next leave"))).toBe(true);
  });
});

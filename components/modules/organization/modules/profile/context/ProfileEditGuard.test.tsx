import { act, fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";

import { ProfileEditGuardProvider, useProfileEditGuard } from "./ProfileEditGuard";

const push = jest.fn();
jest.mock("next/navigation", () => ({
  usePathname: () => "/organization/people/u1/personal",
  useRouter: () => ({ push }),
}));

/** A section with a draft, and a link elsewhere in the profile — a tab, or the header's next leave. */
function Profile({ dirty, save }: { dirty: boolean; save?: () => Promise<boolean> }) {
  const { setDirty, guardLink } = useProfileEditGuard();
  React.useEffect(() => setDirty(dirty, save), [dirty, save, setDirty]);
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
    expect(screen.getByText("Save your changes?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Don’t save" }));
    expect(push).toHaveBeenCalledWith("/organization/people/u1/time-off");
  });

  it("saves the draft and then follows the link; a refused save stays on the page", async () => {
    const save = jest.fn<Promise<boolean>, []>().mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    render(
      <ProfileEditGuardProvider>
        <Profile dirty save={save} />
      </ProfileEditGuardProvider>,
    );

    fireEvent.click(screen.getByText("Next leave"));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
    expect(push).not.toHaveBeenCalled();
    expect(screen.queryByText("Save your changes?")).not.toBeInTheDocument();

    fireEvent.click(screen.getByText("Next leave"));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
    expect(save).toHaveBeenCalledTimes(2);
    expect(push).toHaveBeenCalledWith("/organization/people/u1/time-off");
  });

  it("lets the link through when nothing is unsaved", () => {
    render(
      <ProfileEditGuardProvider>
        <Profile dirty={false} />
      </ProfileEditGuardProvider>,
    );

    expect(fireEvent.click(screen.getByText("Next leave"))).toBe(true);
    expect(screen.queryByText("Save your changes?")).not.toBeInTheDocument();
  });

  it("does nothing outside a profile", () => {
    render(<Profile dirty />);
    expect(fireEvent.click(screen.getByText("Next leave"))).toBe(true);
  });
});

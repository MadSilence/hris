import { act, fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";

import { ProfileEditGuardProvider, useProfileEditGuard } from "./ProfileEditGuard";

const push = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const TAB = "/organization/people/u1/time-off";

/** A tab with a draft, and the ways out of it: links that know nothing of the guard, and a menu item. */
function Profile({ dirty, save }: { dirty: boolean; save?: () => Promise<boolean> }) {
  const { setDirty, leaveTo } = useProfileEditGuard();
  React.useEffect(() => setDirty(dirty, save), [dirty, save, setDirty]);
  return (
    <>
      <a href={TAB}>Time off</a>
      <a href="/organization/people/m1/personal">Their manager</a>
      <a href="/api/documents/d1" download>Contract.pdf</a>
      <a href="/help" target="_blank">Help</a>
      <a href="#bank">Bank details</a>
      <a href="https://example.com/ann">Website</a>
      <button type="button" onClick={() => leaveTo("/organization/chart?person=u1")}>View in org chart</button>
    </>
  );
}

const draw = (props: React.ComponentProps<typeof Profile>) =>
  render(<ProfileEditGuardProvider><Profile {...props} /></ProfileEditGuardProvider>);

const asks = () => screen.queryByText("Save your changes?") !== null;

describe("ProfileEditGuard", () => {
  beforeEach(() => push.mockReset());

  it.each([["Time off", TAB], ["Their manager", "/organization/people/m1/personal"]])(
    "asks before the link %s leaves an unsaved draft, and follows it once the reader agrees",
    (name, href) => {
      draw({ dirty: true });

      // `fireEvent` answers false when the click was prevented.
      expect(fireEvent.click(screen.getByText(name))).toBe(false);
      expect(asks()).toBe(true);
      fireEvent.click(screen.getByRole("button", { name: "Don’t save" }));
      expect(push).toHaveBeenCalledWith(href);
    },
  );

  it("asks before a menu item leaves, and goes at once when nothing is unsaved", () => {
    const { unmount } = draw({ dirty: true });
    fireEvent.click(screen.getByText("View in org chart"));
    expect(asks()).toBe(true);
    expect(push).not.toHaveBeenCalled();
    unmount();

    draw({ dirty: false });
    fireEvent.click(screen.getByText("View in org chart"));
    expect(asks()).toBe(false);
    expect(push).toHaveBeenCalledWith("/organization/chart?person=u1");
  });

  it("leaves alone a click that does not take the page away", () => {
    draw({ dirty: true });
    const tab = screen.getByText("Time off");
    for (const how of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { button: 1 }]) {
      expect(fireEvent.click(tab, how)).toBe(true);
    }
    for (const name of ["Contract.pdf", "Help", "Bank details", "Website"]) {
      expect(fireEvent.click(screen.getByText(name))).toBe(true);
    }
    expect(asks()).toBe(false);
  });

  it("saves the draft and then follows the link; a refused save stays on the page", async () => {
    const save = jest.fn<Promise<boolean>, []>().mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    draw({ dirty: true, save });

    fireEvent.click(screen.getByText("Time off"));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
    expect(push).not.toHaveBeenCalled();
    expect(asks()).toBe(false);

    fireEvent.click(screen.getByText("Time off"));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
    expect(save).toHaveBeenCalledTimes(2);
    expect(push).toHaveBeenCalledWith(TAB);
  });

  it("holds the tab from closing only while a draft is unsaved", () => {
    const { unmount } = draw({ dirty: true });
    expect(fireEvent(window, new Event("beforeunload", { cancelable: true }))).toBe(false);
    unmount();
    draw({ dirty: false });
    expect(fireEvent(window, new Event("beforeunload", { cancelable: true }))).toBe(true);
  });

  it("lets the link through when nothing is unsaved, and outside a profile", () => {
    const { unmount } = draw({ dirty: false });
    expect(fireEvent.click(screen.getByText("Time off"))).toBe(true);
    unmount();

    render(<Profile dirty />);
    expect(fireEvent.click(screen.getByText("Time off"))).toBe(true);
    expect(asks()).toBe(false);
  });
});

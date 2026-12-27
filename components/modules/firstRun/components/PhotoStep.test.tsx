import { fireEvent, render, screen } from "@testing-library/react";

import { uploadUserAvatarAction } from "@/components/modules/organization/modules/profile/actions/uploadUserAvatarAction";
import { PhotoStep } from "./PhotoStep";

jest.mock("@/components/modules/firstRun/actions", () => ({ issueAvatarUploadTokenAction: jest.fn() }));
jest.mock("@/components/modules/organization/modules/profile/actions/uploadUserAvatarAction", () => ({
  uploadUserAvatarAction: jest.fn(),
}));
jest.mock("qrcode", () => ({ toDataURL: jest.fn() }));

const step = (avatarUrl: string | null) => (
  <PhotoStep
    userId="u1"
    fullName="Anna Pol"
    avatarUrl={avatarUrl}
    onRefreshAction={jest.fn()}
    onContinueAction={jest.fn()}
    onSkipAction={jest.fn()}
  />
);

/** The welcome's photo on a computer, read through the real catalogue. */
describe("PhotoStep", () => {
  it("with no photo yet, offers a file and the phone", () => {
    render(step(null));

    expect(screen.getByRole("button", { name: "Choose a file" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Upload from my phone" })).toBeInTheDocument();
  });

  it("once a photo is in, offers one way on, and the file and the phone only when asked for", () => {
    render(step("/uploads/anna.jpg"));

    expect(screen.queryByRole("button", { name: "Upload from my phone" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Choose a file" })).not.toBeInTheDocument();

    // The computer's button and the phone layout's own: the hidden one is hidden by the breakpoint, not by markup.
    fireEvent.click(screen.getAllByRole("button", { name: "Choose a different photo" })[0]);

    expect(screen.getByRole("button", { name: "Choose a file" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Upload from my phone" })).toBeInTheDocument();
    // The photo stays until another replaces it, so the step can still be left with it.
    expect(screen.getByRole("button", { name: "Continue" })).toBeInTheDocument();
  });

  const choose = (file: File) =>
    fireEvent.change(document.querySelector("input[type='file']")!, { target: { files: [file] } });

  it("names the reason for a photo too large to send, and sends nothing", async () => {
    render(step(null));
    const file = new File(["x"], "me.png", { type: "image/png" });
    Object.defineProperty(file, "size", { value: 27 * 1024 * 1024 });
    choose(file);

    expect(await screen.findByText("That file is too large. Choose a smaller one.")).toBeInTheDocument();
    expect(uploadUserAvatarAction).not.toHaveBeenCalled();
  });

  it("stops waiting when the connection is lost, and takes another photo", async () => {
    jest.mocked(uploadUserAvatarAction).mockRejectedValue(new TypeError("Failed to fetch"));
    render(step(null));
    choose(new File(["x"], "me.png", { type: "image/png" }));

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Choose a file" })).toBeEnabled();
  });
});

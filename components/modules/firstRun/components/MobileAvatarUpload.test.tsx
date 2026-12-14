import { fireEvent, render, screen } from "@testing-library/react";

import { ActionStatus } from "@/components/models/ActionStatus";
import { MobileAvatarUpload } from "./MobileAvatarUpload";

const upload = jest.fn();
jest.mock("@/components/modules/firstRun/actions", () => ({
  uploadAvatarByTokenAction: (form: FormData) => upload(form),
}));

const pickFile = (container: HTMLElement) => {
  const input = container.querySelector("input[type=file]") as HTMLInputElement;
  fireEvent.change(input, { target: { files: [new File(["x"], "me.jpg", { type: "image/jpeg" })] } });
};

/** The photo upload on the phone, read through the real catalogue. */
describe("MobileAvatarUpload", () => {
  beforeEach(() => upload.mockReset());

  it("opens the gallery, not the camera: the input asks for an image and has no capture", () => {
    const { container } = render(<MobileAvatarUpload token="t" firstName="Anna" lastName="Pol" company="Acme" />);

    expect(screen.getByRole("heading", { name: "Hi, Anna" })).toBeInTheDocument();
    expect(screen.getByText("Pick a photo for your profile at Acme.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Choose a photo" })).toBeInTheDocument();
    expect(screen.queryByText("From your gallery.")).not.toBeInTheDocument();
    expect(container.querySelector("input[type=file]")).not.toHaveAttribute("capture");
  });

  it("uploading, then that's your photo", async () => {
    let finish: (v: unknown) => void = () => {};
    upload.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
    const { container } = render(<MobileAvatarUpload token="t" firstName="Anna" company="Acme" />);

    pickFile(container);
    expect(screen.getByRole("heading", { name: "Uploading…" })).toBeInTheDocument();

    finish({ status: ActionStatus.SUCCESS });
    expect(await screen.findByRole("heading", { name: "That’s your photo" })).toBeInTheDocument();
  });

  it("a refused upload says why on the page and asks for a new code", async () => {
    upload.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "The photo is larger than 5 MB." });
    const { container } = render(<MobileAvatarUpload token="t" firstName="Anna" company="Acme" />);

    pickFile(container);
    expect(await screen.findByRole("heading", { name: "That didn’t work" })).toBeInTheDocument();
    expect(screen.getByText("The photo is larger than 5 MB.")).toBeInTheDocument();
    expect(screen.getByText("Show a new code on your computer and scan it again.")).toBeInTheDocument();
  });

  it("an upload that never reaches the action ends as failed, not as a bar that never finishes", async () => {
    upload.mockRejectedValue(new Error("Body exceeded 1 MB limit."));
    const { container } = render(<MobileAvatarUpload token="t" firstName="Anna" company="Acme" />);

    pickFile(container);
    expect(await screen.findByRole("heading", { name: "That didn’t work" })).toBeInTheDocument();
  });
});

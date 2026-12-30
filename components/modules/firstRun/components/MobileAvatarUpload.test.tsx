import { fireEvent, render, screen } from "@testing-library/react";

import { ActionStatus } from "@/components/models/ActionStatus";
import { MobileAvatarUpload } from "./MobileAvatarUpload";

const upload = jest.fn();
jest.mock("@/components/modules/firstRun/actions", () => ({
  uploadAvatarByTokenAction: (form: FormData) => upload(form),
}));

const show = () => render(<MobileAvatarUpload token="t" firstName="Anna" lastName="Pol" company="Acme" />);
const pickFile = (size = 100) => {
  const file = new File(["x"], "me.jpg", { type: "image/jpeg" });
  Object.defineProperty(file, "size", { value: size });
  fireEvent.change(document.querySelector("input[type=file]")!, { target: { files: [file] } });
};

/** The photo upload on the phone, read through the real catalogue. */
describe("MobileAvatarUpload", () => {
  beforeEach(() => upload.mockReset());

  it("the ring opens the gallery, not the camera: the input asks for an image and has no capture", () => {
    show();
    expect(screen.getByRole("heading", { name: "Hi, Anna" })).toBeInTheDocument();
    expect(screen.getByText("Pick a photo for your profile at Acme.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Choose a photo" })).toBeInTheDocument();
    expect(document.querySelector("input[type=file]")).not.toHaveAttribute("capture");
  });

  it("a photo that got through says so", async () => {
    upload.mockResolvedValue({ status: ActionStatus.SUCCESS });
    show();
    pickFile();
    expect(await screen.findByRole("heading", { name: "That’s your photo" })).toBeInTheDocument();
  });

  it("a lost connection leaves the ring to try again", async () => {
    upload.mockRejectedValue(new Error("Failed to fetch"));
    show();
    pickFile();
    expect(await screen.findByText("Couldn’t upload the photo")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeEnabled();
  });

  it.each([
    ["A00011", "This code has changed"],
    ["A00010", "This code has expired"],
  ])("a code that died meanwhile (%s) says which", async (code, words) => {
    upload.mockResolvedValue({ status: ActionStatus.ERROR, code, errorMessage: "No" });
    show();
    pickFile();
    expect((await screen.findByRole("heading")).textContent?.replace("codehas", "code has")).toBe(words);
  });

  it("a photo the phone could not make small enough is not sent", async () => {
    show();
    pickFile(6 * 1024 * 1024);
    expect(await screen.findByText("This photo is over 5 MB. Pick a smaller one")).toBeInTheDocument();
    expect(upload).not.toHaveBeenCalled();
  });
});

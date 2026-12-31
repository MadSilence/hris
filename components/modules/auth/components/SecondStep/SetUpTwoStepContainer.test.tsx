import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { SetUpTwoStepContainer } from "./SetUpTwoStepContainer";
import { useAuthService } from "@/components/modules/auth/hooks/useAuthService";
import { partialMock } from "@/test/types";

jest.mock("@/components/modules/auth/hooks/useAuthService");
jest.mock("qrcode", () => ({ __esModule: true, default: { toDataURL: () => Promise.resolve("data:image/png;base64,") } }));

const enrolAtSignInStart = jest.fn();
const service = partialMock<ReturnType<typeof useAuthService>>({ enrolAtSignInStart });

beforeEach(() => {
  enrolAtSignInStart.mockReset();
  enrolAtSignInStart.mockResolvedValue({ otpauthUri: "otpauth://totp/x?secret=AAAA", secret: "AAAABBBB" });
  jest.mocked(useAuthService).mockReturnValue(service);
});

// Every start makes a new secret on the server: two starts left the page showing a key the server no longer held.
describe("SetUpTwoStepContainer", () => {
  it("starts the set-up once, though React runs the effect twice", async () => {
    render(
      <React.StrictMode>
        <SetUpTwoStepContainer brand={{ kind: "noddo" }} returnTo="/welcome" />
      </React.StrictMode>,
    );
    expect(await screen.findByRole("heading", { name: "Set up two-step login" })).toBeInTheDocument();
    expect(enrolAtSignInStart).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["refuses", { writeText: () => Promise.reject(new Error("Write permission denied")) }],
    ["is missing", undefined],
  ])("does not say Copied when the clipboard %s", async (_how, clipboard) => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: clipboard });
    render(<SetUpTwoStepContainer brand={{ kind: "noddo" }} returnTo="/welcome" />);
    fireEvent.click(await screen.findByRole("button", { name: "Can’t scan? Enter a key instead" }));
    await act(async () => void fireEvent.click(await screen.findByRole("button", { name: "Copy key" })));
    expect(screen.queryByText("Copied")).not.toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn’t copy. Select the text and copy it by hand.");
  });
});

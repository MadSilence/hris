import { fireEvent, render, screen } from "@testing-library/react";
import type { HomeMoments, WelcomeBack as Back } from "@/models/home";
import { WelcomeBack } from "./WelcomeBack";

const mockPush = jest.fn();
const mockSeen = jest.fn();
let mockMoments: HomeMoments | undefined;
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({
  useCurrentUser: () => ({ user: { firstName: "Peter", lastName: "Clark" } }),
}));
jest.mock("../hooks/useHomeMoments", () => ({
  useHomeMoments: () => ({ data: mockMoments }),
  useMomentSeen: () => ({ welcomedBack: mockSeen }),
}));

const amy = { id: "amy", name: "Amy Silva", avatarUrl: null, startedOn: "2026-11-30" };
const show = (over: Partial<Back>) => {
  mockMoments = {
    yearsToday: null,
    firstTimeOff: false,
    welcomeBack: { lastDay: "2026-12-04", days: 5, weeks: 1, joined: [], news: null, requests: [], ...over },
  };
  return render(<WelcomeBack />);
};

describe("Welcome back", () => {
  beforeEach(() => jest.clearAllMocks());

  it("counts what happened and leads to the inbox when something waits", () => {
    show({
      joined: [amy],
      news: { id: "n", title: "The office closes at 15:00", authorName: "Lena Novak" },
      requests: ["Emma Brown", "Tom Wilson"],
    });
    expect(screen.getByText("Welcome back, Peter")).toBeInTheDocument();
    expect(screen.getByText("Three things from the week you were off")).toBeInTheDocument();
    expect(screen.getByText("Amy Silva joined your team")).toBeInTheDocument();
    expect(screen.getByText("Two requests wait for you")).toBeInTheDocument();
    expect(screen.getByText("From Emma Brown and Tom Wilson")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Open inbox" }));
    expect(mockSeen).toHaveBeenCalledWith("2026-12-04");
    expect(mockPush).toHaveBeenCalledWith("/inbox");
  });

  it("with nothing waiting has only Got it", () => {
    show({ joined: [amy], days: 1, weeks: 0 });
    expect(screen.getByText("One thing from the day you were off")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Open inbox" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Got it" }));
    expect(mockSeen).toHaveBeenCalledWith("2026-12-04");
  });

  it("names each person once and counts the rest", () => {
    show({ requests: ["A One", "A One", "B Two", "C Three", "D Four"] });
    expect(screen.getByText("Five requests wait for you")).toBeInTheDocument();
    expect(screen.getByText("From A One, B Two, and 2 others")).toBeInTheDocument();
  });

  it("does not open when nothing happened or it cannot be read", () => {
    show({});
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    mockMoments = undefined;
    render(<WelcomeBack />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

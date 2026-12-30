import { render } from "@testing-library/react";
import { toast } from "sonner";
import type { HomeMoments } from "@/models/home";
import { FirstTimeOffToast } from "./FirstTimeOffToast";

const mockTold = jest.fn();
let mockMoments: HomeMoments | undefined;
jest.mock("sonner", () => ({ toast: { custom: jest.fn() } }));
jest.mock("../hooks/useHomeMoments", () => ({
  useHomeMoments: () => ({ data: mockMoments }),
  useMomentSeen: () => ({ toldFirstTimeOff: mockTold }),
}));

const moments = (firstTimeOff: boolean): HomeMoments => ({ yearsToday: null, firstTimeOff, welcomeBack: null });

describe("The first approved time off", () => {
  beforeEach(() => jest.clearAllMocks());

  it("is said once and marked as told", () => {
    mockMoments = moments(true);
    const { rerender } = render(<FirstTimeOffToast />);
    rerender(<FirstTimeOffToast />);
    expect(toast.custom).toHaveBeenCalledTimes(1);
    expect(mockTold).toHaveBeenCalledTimes(1);
  });

  it("is not said, nor marked, while there is none or nothing is known", () => {
    for (const known of [undefined, moments(false)]) {
      mockMoments = known;
      render(<FirstTimeOffToast />);
    }
    expect(toast.custom).not.toHaveBeenCalled();
    expect(mockTold).not.toHaveBeenCalled();
  });
});

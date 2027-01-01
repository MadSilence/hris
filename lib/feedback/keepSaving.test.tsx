import { act } from "@testing-library/react";
import { toast } from "sonner";
import { ActionStatus } from "@/components/models/ActionStatus";
import { forgetSaving, keepSaving } from "./keepSaving";
import { savesArrived } from "./savesOnTheirWay";

jest.mock("sonner", () => ({ toast: Object.assign(jest.fn(), { success: jest.fn(), error: jest.fn(), dismiss: jest.fn() }) }));

const words = { offline: "No internet", back: "Saved again" };
const down = () => Promise.reject(new TypeError("Failed to fetch"));
const saved = { status: ActionStatus.SUCCESS };

describe("keepSaving", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
  });
  afterEach(() => {
    forgetSaving("a");
    jest.useRealTimers();
  });

  it("says there is no internet and, once the latest answers are in, that they are saved", async () => {
    await keepSaving("a", down, words);
    expect(toast).toHaveBeenCalledWith("No internet", expect.objectContaining({ duration: Infinity }));
    const stillDown = jest.fn(down);
    await keepSaving("a", stillDown, words);
    const latest = jest.fn().mockResolvedValue(saved);
    await act(async () => { await keepSaving("a", latest, words); });
    await act(async () => { await jest.advanceTimersByTimeAsync(5000); });
    expect(latest).toHaveBeenCalledTimes(1);
    expect(toast.dismiss).toHaveBeenCalled();
    expect(toast.success).toHaveBeenCalledWith("Saved again");
  });

  it("tries at once when the browser is online again", async () => {
    const send = jest.fn().mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValue(saved);
    await keepSaving("a", send, words);
    await act(async () => {
      window.dispatchEvent(new Event("online"));
      await jest.advanceTimersByTimeAsync(0);
    });
    expect(toast.success).toHaveBeenCalledWith("Saved again");
  });

  it("never says saved for what the server refused, and stops trying", async () => {
    const send = jest.fn().mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValue({ status: ActionStatus.ERROR });
    await keepSaving("a", send, words);
    await act(async () => { await jest.advanceTimersByTimeAsync(20000); });
    expect(send).toHaveBeenCalledTimes(2);
    expect(toast.success).not.toHaveBeenCalled();
    expect(toast.dismiss).toHaveBeenCalled();
  });

  it("does not take a mistake in our own code for a lost connection", async () => {
    const mistake = new TypeError("Cannot read properties of undefined (reading 'id')");
    await expect(keepSaving("a", () => Promise.reject(mistake), words)).rejects.toBe(mistake);
    expect(toast).not.toHaveBeenCalled();
  });

  it("leaves any other failure to its caller", async () => {
    await expect(keepSaving("a", () => Promise.reject(new Error("broken")), words)).rejects.toThrow("broken");
    expect(toast).not.toHaveBeenCalled();
  });

  it("holds a read of the same thing until what was kept is in", async () => {
    const send = jest.fn().mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValue(saved);
    await keepSaving("a", send, words);
    const read = jest.fn();
    void savesArrived("a").then(read);
    await act(async () => { await jest.advanceTimersByTimeAsync(4000); });
    expect(read).not.toHaveBeenCalled();
    await act(async () => { await jest.advanceTimersByTimeAsync(2000); });
    expect(read).toHaveBeenCalledTimes(1);
  });

  it("stops once the answers went out another way", async () => {
    const send = jest.fn(down);
    await keepSaving("a", send, words);
    forgetSaving("a");
    await act(async () => { await jest.advanceTimersByTimeAsync(20000); });
    expect(send).toHaveBeenCalledTimes(1);
  });
});

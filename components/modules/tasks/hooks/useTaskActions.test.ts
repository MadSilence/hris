import { act, renderHook } from "@testing-library/react";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { aTask } from "@/test/fixtures/lifecycleProcess";
import { useTaskActions } from "./useTaskActions";

const mockInvalidate = jest.fn().mockResolvedValue(undefined);
jest.mock("@/lib/queryKeys/tasks", () => ({ useInvalidateTasks: () => mockInvalidate }));
jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: jest.fn() }));

const held = jest.mocked(holdWithUndo);

describe("a task ticked in a list", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockInvalidate.mockClear().mockResolvedValue(undefined);
    Element.prototype.animate = jest.fn() as unknown as Element["animate"];
    held.mockImplementation(async ({ invalidate }) => {
      await invalidate();
      return true;
    });
  });
  afterEach(() => {
    delete (Element.prototype as { animate?: unknown }).animate;
    jest.useRealTimers();
  });

  it("stays, ticked, until the tick has been seen, and only then is the list read again", async () => {
    const { result } = renderHook(() => useTaskActions("2026-01-05"));
    act(() => void result.current.complete(aTask({ id: "t1" })));
    await act(() => jest.advanceTimersByTimeAsync(600));
    expect(result.current.ticked.has("t1")).toBe(true);
    expect(mockInvalidate).not.toHaveBeenCalled();
    await act(() => jest.advanceTimersByTimeAsync(600));
    expect(mockInvalidate).toHaveBeenCalled();
    expect(result.current.ticked.has("t1")).toBe(false);
  });

  it("is unticked at once when the server refuses it", async () => {
    held.mockResolvedValue(false);
    const { result } = renderHook(() => useTaskActions("2026-01-05"));
    await act(async () => void (await result.current.complete(aTask({ id: "t1" }))));
    expect(result.current.ticked.size).toBe(0);
  });
});

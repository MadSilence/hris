import { act, renderHook } from "@testing-library/react";
import { MAX_RECORDING_MS, useNameRecorder } from "./useNameRecorder";

class FakeRecorder {
  static isTypeSupported = (type: string) => type === "audio/webm;codecs=opus";
  static last: FakeRecorder | null = null;
  state: "inactive" | "recording" = "inactive";
  mimeType: string;
  ondataavailable: ((event: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;
  stopCalls = 0;

  constructor(_stream: unknown, options?: { mimeType?: string }) {
    this.mimeType = options?.mimeType ?? "";
    FakeRecorder.last = this;
  }

  start() {
    this.state = "recording";
  }

  stop() {
    this.stopCalls += 1;
    this.state = "inactive";
    this.ondataavailable?.({ data: new Blob(["voice"], { type: this.mimeType }) });
    this.onstop?.();
  }
}

const track = { stop: jest.fn() };
const stream = { getTracks: () => [track] };

const setMedia = (getUserMedia: jest.Mock) => {
  Object.defineProperty(navigator, "mediaDevices", { value: { getUserMedia }, configurable: true });
};

describe("recording how to say a name", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    Object.defineProperty(globalThis, "MediaRecorder", { value: FakeRecorder, configurable: true, writable: true });
    FakeRecorder.last = null;
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("stops by itself at ten seconds and hands over the recording", async () => {
    setMedia(jest.fn().mockResolvedValue(stream));
    const onFinished = jest.fn();
    const { result } = renderHook(() => useNameRecorder(onFinished));

    await act(async () => {
      await result.current.start();
    });
    expect(result.current.state).toBe("recording");

    act(() => {
      jest.advanceTimersByTime(MAX_RECORDING_MS - 1);
    });
    expect(FakeRecorder.last?.stopCalls).toBe(0);

    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(FakeRecorder.last?.stopCalls).toBe(1);
    expect(result.current.state).toBe("idle");
    expect(onFinished).toHaveBeenCalledTimes(1);
    const recording = onFinished.mock.calls[0]![0];
    expect(recording.contentType).toBe("audio/webm");
    expect(recording.durationMs).toBeLessThanOrEqual(MAX_RECORDING_MS);
    expect(track.stop).toHaveBeenCalled();
  });

  it("records nothing when the microphone is allowed after the edit was left", async () => {
    let allow!: (value: typeof stream) => void;
    setMedia(jest.fn(() => new Promise((resolve) => { allow = resolve; })));
    track.stop.mockClear();
    const { result, unmount } = renderHook(() => useNameRecorder(jest.fn()));

    let started!: Promise<void>;
    act(() => {
      started = result.current.start();
    });
    unmount();
    await act(async () => {
      allow(stream);
      await started;
    });
    expect(FakeRecorder.last).toBeNull();
    expect(track.stop).toHaveBeenCalled();
  });

  it("says the microphone is blocked when the browser refuses it", async () => {
    setMedia(jest.fn().mockRejectedValue(new DOMException("denied", "NotAllowedError")));
    const { result } = renderHook(() => useNameRecorder(jest.fn()));

    await act(async () => {
      await result.current.start();
    });
    expect(result.current.state).toBe("blocked");
  });
});

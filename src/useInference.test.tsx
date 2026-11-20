import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { useInference } from "./useInference";
import { predict } from "./api";
import type { Prediction, PredictionInput } from "./types";

vi.mock("./api", () => ({ predict: vi.fn() }));
const config: PredictionInput = {
  source: "mnist",
  sample_index: 0,
  corruption: "gaussian_noise",
  level: 0,
};
const result = (digit: number) =>
  ({ input_digest: String(digit), models: [] }) as unknown as Prediction;
const defer = () => {
  let resolve!: (p: Prediction) => void;
  const promise = new Promise<Prediction>((r) => {
    resolve = r;
  });
  return { promise, resolve };
};
afterEach(() => vi.resetAllMocks());

describe("shared inference requests", () => {
  it("starts empty without issuing a request", () => {
    const { result } = renderHook(() => useInference(null));
    expect(result.current.result).toBeNull();
    expect(predict).not.toHaveBeenCalled();
  });

  it("discards an older response after the slider changes", async () => {
    const first = defer(),
      second = defer();
    vi.mocked(predict)
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise);
    const { result: state, rerender } = renderHook(
      ({ input }) => useInference(input),
      { initialProps: { input: config } },
    );
    await waitFor(() => expect(predict).toHaveBeenCalledTimes(1));
    rerender({ input: { ...config, level: 0.2 } });
    await waitFor(() => expect(predict).toHaveBeenCalledTimes(2));
    await act(async () => second.resolve(result(7)));
    expect(state.current.result?.input_digest).toBe("7");
    await act(async () => first.resolve(result(2)));
    expect(state.current.result?.input_digest).toBe("7");
  });

  it("clearing while a request is pending leaves results empty", async () => {
    const request = defer();
    vi.mocked(predict).mockReturnValueOnce(request.promise);
    const { result: state, rerender } = renderHook(
      ({ input }: { input: PredictionInput | null }) => useInference(input),
      { initialProps: { input: config as PredictionInput | null } },
    );
    await waitFor(() => expect(predict).toHaveBeenCalledTimes(1));
    rerender({ input: null });
    await act(async () => request.resolve(result(7)));
    expect(state.current.result).toBeNull();
    expect(state.current.loading).toBe(false);
  });

  it("surfaces a backend error without fabricating predictions", async () => {
    vi.mocked(predict).mockRejectedValueOnce(new Error("Verifikasi gagal"));
    const { result } = renderHook(() => useInference(config));
    await waitFor(() => expect(result.current.error).toBe("Verifikasi gagal"));
    expect(result.current.result).toBeNull();
  });
});

it("keeps the last valid result explicitly previous until updated corruption completes", async () => {
  const next = defer();
  vi.mocked(predict)
    .mockResolvedValueOnce(result(7))
    .mockReturnValueOnce(next.promise);
  const { result: state, rerender } = renderHook(
    ({ input }) => useInference(input),
    { initialProps: { input: config } },
  );
  await waitFor(() => expect(state.current.result?.input_digest).toBe("7"));
  rerender({ input: { ...config, level: 0.3 } });
  expect(state.current.result?.input_digest).toBe("7");
  expect(state.current.isPrevious).toBe(true);
  await waitFor(() => expect(predict).toHaveBeenCalledTimes(2));
  await act(async () => next.resolve(result(2)));
  expect(state.current.result?.input_digest).toBe("2");
  expect(state.current.isPrevious).toBe(false);
});

it("retains previous output after a failed update and clears it immediately for a different sample", async () => {
  vi.mocked(predict)
    .mockResolvedValueOnce(result(7))
    .mockRejectedValueOnce(new Error("Pembaruan gagal"));
  const { result: state, rerender } = renderHook(
    ({ input }) => useInference(input),
    { initialProps: { input: config } },
  );
  await waitFor(() => expect(state.current.result?.input_digest).toBe("7"));
  rerender({ input: { ...config, level: 0.3 } });
  await waitFor(() => expect(state.current.error).toBe("Pembaruan gagal"));
  expect(state.current.result?.input_digest).toBe("7");
  expect(state.current.isPrevious).toBe(true);
  vi.mocked(predict).mockReturnValue(new Promise(() => {}));
  rerender({ input: { ...config, sample_index: 1 } });
  expect(state.current.result).toBeNull();
});

it("clears completed output while a refresh is pending and never resurrects it", async () => {
  const next = defer();
  vi.mocked(predict)
    .mockResolvedValueOnce(result(7))
    .mockReturnValueOnce(next.promise);
  const { result: state, rerender } = renderHook(
    ({ input }: { input: PredictionInput | null }) => useInference(input),
    { initialProps: { input: config as PredictionInput | null } },
  );
  await waitFor(() => expect(state.current.result?.input_digest).toBe("7"));
  rerender({ input: { ...config, level: 0.3 } });
  await waitFor(() => expect(predict).toHaveBeenCalledTimes(2));
  rerender({ input: null });
  expect(state.current.result).toBeNull();
  await act(async () => next.resolve(result(2)));
  expect(state.current.result).toBeNull();
});

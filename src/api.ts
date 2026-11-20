import type { Prediction, PredictionInput, Sample, Status } from "./types";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, options);
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const detail = data?.detail;
    throw new Error(
      typeof detail === "string"
        ? detail
        : "Permintaan tidak berhasil. Periksa koneksi backend.",
    );
  }
  return response.json() as Promise<T>;
}
export const getStatus = (signal?: AbortSignal) =>
  request<Status>("/api/status", { signal });
export const getSample = (index: number, signal?: AbortSignal) =>
  request<Sample>(`/api/samples/${index}`, { signal });
export const predict = (input: PredictionInput, signal?: AbortSignal) =>
  request<Prediction>("/api/predict", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    signal,
  });

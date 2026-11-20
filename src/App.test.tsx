import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import App from "./App";
import { getSample, getStatus, predict } from "./api";
import type { Status } from "./types";

vi.mock("./api", () => ({
  getSample: vi.fn(),
  getStatus: vi.fn(),
  predict: vi.fn(),
}));
beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    fillRect: vi.fn(),
  } as unknown as CanvasRenderingContext2D);
  vi.mocked(getStatus).mockResolvedValue({
    state: "ready",
    message: "Model terverifikasi",
    models: {},
  } as Status);
  vi.mocked(getSample).mockResolvedValue({
    index: 0,
    label: 7,
    image: "data:image/png;base64,test",
  });
  vi.mocked(predict).mockResolvedValue({
    models: [],
    clean_preview: "clean",
    corrupted_preview: "corrupt",
    input_digest: "test",
    corruption: "gaussian_noise",
    level: 0,
  });
});

it("offers a keyboard-accessible MNIST input and clears it with its results", async () => {
  render(<App />);
  await waitFor(() =>
    expect(screen.getByRole("button", { name: /Contoh MNIST/ })).toBeEnabled(),
  );
  fireEvent.click(screen.getByRole("button", { name: /Contoh MNIST/ }));
  await screen.findByText(/Label asli: 7/);
  await waitFor(() => expect(predict).toHaveBeenCalled());
  expect(vi.mocked(predict).mock.calls[0][0]).toMatchObject({
    source: "mnist",
    sample_index: 0,
  });
  fireEvent.click(screen.getByRole("button", { name: /Hapus/ }));
  expect(screen.queryByText(/Label asli: 7/)).not.toBeInTheDocument();
  expect(screen.queryByAltText(/Masukan model bersih/)).not.toBeInTheDocument();
});

it("exposes backend failure and disables sample inference", async () => {
  vi.mocked(getStatus).mockResolvedValue({
    state: "failed",
    message: "Verifikasi gagal: SHA-256",
    models: {},
  });
  render(<App />);
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Verifikasi gagal",
  );
  expect(screen.getByRole("button", { name: /Contoh MNIST/ })).toBeDisabled();
});

it("shows both training origins without an origin selector", async () => {
  render(<App />);
  await waitFor(() =>
    expect(screen.getByRole("button", { name: /Contoh MNIST/ })).toBeEnabled(),
  );
  expect(
    screen.queryByRole("combobox", { name: "Asal pelatihan" }),
  ).not.toBeInTheDocument();
  expect(
    screen.getAllByRole("group", { name: "Prediksi PyTorch" }),
  ).toHaveLength(3);
  expect(
    screen.getAllByRole("group", { name: "Prediksi TensorFlow" }),
  ).toHaveLength(3);
});

it("exposes framework legend semantics and a compact paired summary beside the slider", async () => {
  render(<App />);
  expect(
    screen.getByRole("group", {
      name: "Dua asal pelatihan ditampilkan bersamaan",
    }),
  ).toBeVisible();
  const summary = screen.getByRole("region", { name: "Ringkasan prediksi" });
  expect(summary.closest(".corruption-panel")).not.toBeNull();
});

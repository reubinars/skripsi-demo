import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { PredictionSummary } from "./PredictionSummary";
import type { ModelMeta, ModelResult, Prediction } from "../types";

const models: ModelMeta[] = ["LeNet-5", "Custom CNN V0", "ResNet-8"].map(
  (name, i) => ({
    name,
    architecture: ["lenet5", "custom", "resnet8"][i],
    origin: "pytorch",
    parameters: 1,
    seed: 2,
    test_accuracy: 0.99,
    accuracy_note: null,
  }),
);
const data: Prediction = {
  models: models.flatMap((meta, i) =>
    ["pytorch", "tensorflow"].map(
      (origin, j) =>
        ({
          ...meta,
          origin,
          prediction: i + j,
          clean_prediction: 7,
          probabilities: Array.from({ length: 10 }, (_, digit) =>
            digit === i + j ? 0.8 : 0.2 / 9,
          ),
          clean_probabilities: [],
          inference_ms: 0.5,
        }) as ModelResult,
    ),
  ),
  clean_preview: "clean",
  corrupted_preview: "corrupt",
  input_digest: "test",
  corruption: "gaussian_noise",
  level: 0.2,
};
it("pairs six results next to controls and labels retained data as previous", () => {
  render(
    <PredictionSummary
      models={models}
      result={data}
      isPrevious
      loading
      context="Hasil sebelumnya · Noise σ 0,2"
    />,
  );
  const table = screen.getByRole("table", { name: "Prediksi enam model" });
  expect(within(table).getAllByRole("row")).toHaveLength(4);
  expect(
    within(table).getByRole("columnheader", { name: "PyTorch" }),
  ).toBeVisible();
  expect(
    within(table).getByRole("columnheader", { name: "TensorFlow" }),
  ).toBeVisible();
  expect(within(table).getAllByText("80,0%")).toHaveLength(6);
  expect(screen.getByText(/Hasil sebelumnya/)).toBeVisible();
  expect(
    screen.getByRole("region", { name: "Ringkasan prediksi" }),
  ).toHaveAttribute("aria-busy", "true");
});
it("clears every summary prediction when input is cleared", () => {
  const { rerender } = render(
    <PredictionSummary
      models={models}
      result={data}
      isPrevious={false}
      loading={false}
      context="Hasil aktif"
    />,
  );
  rerender(
    <PredictionSummary
      models={models}
      result={null}
      isPrevious={false}
      loading={false}
      context="Gambar digit atau pilih contoh MNIST."
    />,
  );
  expect(screen.queryAllByText("80,0%")).toHaveLength(0);
  expect(screen.getAllByText("—")).toHaveLength(6);
});

it("keeps error recovery beside the mobile controls", () => {
  const retry = vi.fn();
  render(
    <PredictionSummary
      models={models}
      result={data}
      isPrevious
      loading={false}
      context="Hasil sebelumnya · pembaruan gagal"
      error="Pembaruan tidak tersedia."
      onRetry={retry}
    />,
  );
  expect(screen.getByText("Pembaruan tidak tersedia.")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Coba lagi prediksi" }));
  expect(retry).toHaveBeenCalledTimes(1);
});

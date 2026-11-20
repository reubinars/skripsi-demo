import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { ModelCard, ModelDetail } from "./ModelCard";
import type { ModelMeta, ModelResult, Origin } from "../types";

const meta: ModelMeta = {
  architecture: "lenet5",
  name: "LeNet-5",
  parameters: 61706,
  seed: 4,
  origin: "pytorch",
  test_accuracy: 0.9855,
  accuracy_note: null,
};
const model = (
  origin: Origin,
  digit: number,
  probability: number,
): ModelResult => ({
  ...meta,
  origin,
  prediction: digit,
  clean_prediction: 7,
  probabilities: Array.from({ length: 10 }, (_, i) =>
    i === digit ? probability : (1 - probability) / 9,
  ),
  clean_probabilities: Array.from({ length: 10 }, (_, i) =>
    i === 7 ? 0.9 : 0.1 / 9,
  ),
  inference_ms: origin === "pytorch" ? 0.42 : 0.61,
});

it("shows both origins with independent predictions, clean baselines and red-pen verdicts", () => {
  render(
    <ModelCard
      meta={meta}
      results={[model("pytorch", 7, 0.8), model("tensorflow", 1, 0.6)]}
      index={0}
      loading={false}
      isCorrupted
    />,
  );
  const pt = screen.getByRole("group", { name: "Prediksi PyTorch" });
  const tf = screen.getByRole("group", { name: "Prediksi TensorFlow" });
  expect(within(pt).getByText("7", { exact: true })).toBeVisible();
  expect(within(pt).getByText(/80,0%/)).toBeVisible();
  expect(within(tf).getByText("1", { exact: true })).toBeVisible();
  expect(within(tf).getByText(/60,0%/)).toBeVisible();
  expect(screen.getByText(/Prediksi berbeda/)).toBeVisible();
  expect(screen.getAllByText(/90,0%/)).toHaveLength(2);
  expect(
    within(pt).getByText("sama seperti tanpa gangguan"),
  ).toBeInTheDocument();
  expect(
    within(tf).getByText("berubah dari 7 tanpa gangguan"),
  ).toBeInTheDocument();
});

it("details both origins' distributions and labels timings as demo CPU inference", () => {
  render(
    <ModelDetail
      meta={meta}
      results={[model("pytorch", 7, 0.8), model("tensorflow", 1, 0.6)]}
    />,
  );
  const table = screen.getByRole("table", { name: /Probabilitas LeNet-5/ });
  expect(table).toBeVisible();
  expect(within(table).getAllByRole("row")).toHaveLength(11);
  expect(screen.getByText(/Inferensi demo · ONNX CPU/)).toBeVisible();
  expect(screen.getByText(/0,42 ms/)).toBeVisible();
  expect(screen.getByText(/0,61 ms/)).toBeVisible();
});

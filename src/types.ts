export type Origin = "pytorch" | "tensorflow";
export type Corruption = "gaussian_noise" | "gaussian_blur" | "salt_pepper";
export interface ModelMeta {
  architecture: string;
  name: string;
  origin: Origin;
  seed: number;
  parameters: number;
  test_accuracy: number;
  accuracy_note: string | null;
}
export interface ModelResult extends ModelMeta {
  prediction: number;
  clean_prediction: number;
  probabilities: number[];
  clean_probabilities: number[];
  inference_ms: number;
}
export interface Prediction {
  models: ModelResult[];
  clean_preview: string;
  corrupted_preview: string;
  input_digest: string;
  corruption: Corruption;
  level: number;
}
export interface PredictionInput {
  source: "canvas" | "mnist";
  image?: string;
  sample_index?: number;
  corruption: Corruption;
  level: number;
}
export interface Status {
  state: "verifying" | "ready" | "failed";
  message: string;
  models: Partial<Record<Origin, ModelMeta[]>>;
}
export interface Sample {
  index: number;
  label: number;
  image: string;
}

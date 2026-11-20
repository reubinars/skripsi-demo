import { LoaderCircle, RotateCcw } from "lucide-react";
import type { ModelMeta, Prediction } from "../types";

export function PredictionSummary({
  models,
  result,
  isPrevious,
  loading,
  context,
  error,
  onRetry,
}: {
  models: ModelMeta[];
  result: Prediction | null;
  isPrevious: boolean;
  loading: boolean;
  context: string;
  error?: string;
  onRetry?: () => void;
}) {
  return (
    <section
      className={`compact-predictions ${isPrevious ? "is-previous" : ""}`}
      aria-labelledby="compact-predictions-title"
      aria-busy={loading}
    >
      <div className="compact-summary-heading">
        <h3 id="compact-predictions-title">Ringkasan prediksi</h3>
        {loading && (
          <LoaderCircle size={14} className="spin" aria-hidden="true" />
        )}
      </div>
      <p className="summary-context">{context}</p>
      {error && <p className="summary-error">{error}</p>}
      {error && onRetry && (
        <button
          className="secondary-button summary-retry"
          aria-label="Coba lagi prediksi"
          onClick={onRetry}
        >
          <RotateCcw size={14} aria-hidden="true" />
          Coba lagi
        </button>
      )}
      <table aria-label="Prediksi enam model">
        <thead>
          <tr>
            <th scope="col">Model</th>
            <th scope="col" className="framework-pytorch">
              PyTorch
            </th>
            <th scope="col" className="framework-tensorflow">
              TensorFlow
            </th>
          </tr>
        </thead>
        <tbody>
          {models.map((meta) => (
            <tr key={meta.architecture}>
              <th scope="row">{meta.name}</th>
              {(["pytorch", "tensorflow"] as const).map((origin) => {
                const prediction = result?.models.find(
                  (model) =>
                    model.architecture === meta.architecture &&
                    model.origin === origin,
                );
                return (
                  <td key={origin} className={`framework-${origin}`}>
                    <span className="summary-digit">
                      {prediction?.prediction ?? "—"}
                    </span>
                    <span
                      className="summary-probability"
                      aria-hidden={!prediction || undefined}
                    >
                      {prediction
                        ? `${(prediction.probabilities[prediction.prediction] * 100).toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`
                        : "\u00a0"}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

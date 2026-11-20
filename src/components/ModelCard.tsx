import type { ModelMeta, ModelResult, Origin } from "../types";
import { CrossMark, RingMark, TickMark } from "./Marks";

const ORIGINS: Origin[] = ["pytorch", "tensorflow"];
const LABELS = { pytorch: "PyTorch", tensorflow: "TensorFlow" };
const percent = (value: number) =>
  (value * 100).toLocaleString("id-ID", {
    maximumFractionDigits: 1,
    minimumFractionDigits: 1,
  });

function CleanBaseline({
  result,
  isCorrupted,
}: {
  result?: ModelResult;
  isCorrupted: boolean;
}) {
  if (!result)
    return (
      <span className="clean-baseline">
        <span className="change-chip neutral">—</span>
      </span>
    );
  const cleanConfidence = result.clean_probabilities[result.clean_prediction];
  const delta =
    (result.probabilities[result.clean_prediction] - cleanConfidence) * 100;
  const tone =
    !isCorrupted || Math.abs(delta) < 0.05
      ? "neutral"
      : delta < 0
        ? "negative"
        : "positive";
  return (
    <span className="clean-baseline">
      <span className="baseline-text">
        tanpa gangguan: {result.clean_prediction} · {percent(cleanConfidence)}%
      </span>
      <span
        className={`change-chip ${tone}`}
        title="Perubahan probabilitas digit prediksi bersih, dalam poin persentase"
      >
        {isCorrupted
          ? `${delta > 0.05 ? "+" : delta < -0.05 ? "−" : "±"}${Math.abs(delta).toLocaleString("id-ID", { maximumFractionDigits: 1 })} pp`
          : "Asli"}
      </span>
    </span>
  );
}

function FrameworkPrediction({
  origin,
  result,
  loading,
  isCorrupted,
  order,
}: {
  origin: Origin;
  result?: ModelResult;
  loading: boolean;
  isCorrupted: boolean;
  order: number;
}) {
  const changed =
    !!result && isCorrupted && result.prediction !== result.clean_prediction;
  return (
    <div
      className={`framework-prediction framework-${origin} ${changed ? "is-changed" : ""}`}
      role="group"
      aria-label={`Prediksi ${LABELS[origin]}`}
      style={{ "--order": order } as React.CSSProperties}
    >
      <span className="framework-label">{LABELS[origin]}</span>
      <span className="answer-box">
        <span
          key={result ? `d${result.prediction}` : "empty"}
          className={`predicted-digit ${!result ? "empty-digit" : ""}`}
        >
          {result ? result.prediction : "—"}
        </span>
        {changed && <RingMark key={`ring${result!.prediction}`} />}
      </span>
      <span className="answer-notes">
        {result ? (
          <span className="confidence">
            {percent(result.probabilities[result.prediction])}%
          </span>
        ) : (
          <span className="empty-prediction">
            {loading ? "Memproses…" : "Menunggu digit"}
          </span>
        )}
        <span className="prediction-caption visually-hidden">
          probabilitas prediksi
        </span>
        <CleanBaseline result={result} isCorrupted={isCorrupted} />
      </span>
      {result && isCorrupted && (
        <span className="verdict-mark">
          {changed ? <CrossMark key="x" /> : <TickMark key="v" />}
          <span className="visually-hidden">
            {changed
              ? `berubah dari ${result.clean_prediction} tanpa gangguan`
              : "sama seperti tanpa gangguan"}
          </span>
        </span>
      )}
    </div>
  );
}

export function ModelCard({
  meta,
  results = [],
  index,
  loading,
  isCorrupted,
}: {
  meta: ModelMeta;
  results?: ModelResult[];
  index: number;
  loading: boolean;
  isCorrupted: boolean;
}) {
  const pair = ORIGINS.map((origin) =>
    results.find((result) => result.origin === origin),
  );
  const complete = pair.every(Boolean);
  const agree = complete && pair[0]!.prediction === pair[1]!.prediction;
  return (
    <article
      className={`model-card answer-row model-${meta.architecture}`}
      aria-labelledby={`model-${index}`}
      aria-busy={loading}
    >
      <div className="row-label">
        <h3 id={`model-${index}`}>{meta.name}</h3>
        <p className="model-parameters">
          {meta.parameters ? (
            <>
              <span>{meta.parameters.toLocaleString("id-ID")} parameter</span>
              <span>seed {meta.seed}</span>
            </>
          ) : (
            "Memuat metadata…"
          )}
        </p>
        <p
          className={`framework-agreement ${complete ? (agree ? "same" : "different") : ""}`}
        >
          {complete
            ? agree
              ? "Prediksi sama di kedua framework"
              : "Prediksi berbeda antar framework"
            : "Dua asal pelatihan"}
        </p>
      </div>
      {ORIGINS.map((origin, i) => (
        <FrameworkPrediction
          key={origin}
          origin={origin}
          result={pair[i]}
          loading={loading}
          isCorrupted={isCorrupted}
          order={index * 2 + i}
        />
      ))}
    </article>
  );
}

export function ModelDetail({
  meta,
  results = [],
}: {
  meta: ModelMeta;
  results?: ModelResult[];
}) {
  const pair = ORIGINS.map((origin) =>
    results.find((result) => result.origin === origin),
  );
  return (
    <article
      className="model-detail"
      aria-labelledby={`detail-${meta.architecture}`}
    >
      <h3 id={`detail-${meta.architecture}`}>{meta.name}</h3>
      <table
        className="paired-distribution"
        aria-label={`Probabilitas ${meta.name}`}
      >
        <thead>
          <tr>
            <th scope="col">Digit</th>
            {ORIGINS.map((origin) => (
              <th key={origin} scope="col">
                {LABELS[origin]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 10 }, (_, digit) => (
            <tr key={digit}>
              <th scope="row">{digit}</th>
              {ORIGINS.map((origin, i) => {
                const result = pair[i];
                const probability = result?.probabilities[digit] ?? 0;
                return (
                  <td
                    key={origin}
                    className={
                      result?.prediction === digit ? "top-probability" : ""
                    }
                  >
                    <span className="bar-track" aria-hidden="true">
                      <span style={{ width: `${probability * 100}%` }} />
                    </span>
                    <span className="bar-value">
                      {result ? `${percent(probability)}%` : "—"}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="paired-timing">
        <span>Inferensi demo · ONNX CPU</span>
        {ORIGINS.map((origin, i) => (
          <span key={origin}>
            {LABELS[origin]}{" "}
            <strong>
              {pair[i]
                ? `${pair[i]!.inference_ms.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ms`
                : "—"}
            </strong>
          </span>
        ))}
      </p>
    </article>
  );
}

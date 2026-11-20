import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  Eraser,
  LoaderCircle,
  RotateCcw,
  Shuffle,
  TriangleAlert,
} from "lucide-react";
import { getSample, getStatus } from "./api";
import { DigitCanvas } from "./components/DigitCanvas";
import { InputPreview } from "./components/InputPreview";
import { CrossMark, TickMark } from "./components/Marks";
import { ModelCard, ModelDetail } from "./components/ModelCard";
import { PredictionSummary } from "./components/PredictionSummary";
import {
  CORRUPTIONS,
  RobustnessControls,
} from "./components/RobustnessControls";
import type { Corruption, ModelMeta, Origin, Sample, Status } from "./types";
import { useInference } from "./useInference";

const PLACEHOLDERS = ["LeNet-5", "Custom CNN V0", "ResNet-8"].map(
  (name, index) => ({
    name,
    architecture: ["lenet5", "custom", "resnet8"][index],
    parameters: 0,
    seed: 0,
    test_accuracy: 0,
    accuracy_note: null,
    origin: "pytorch" as Origin,
  }),
);

export default function App() {
  const [status, setStatus] = useState<Status>({
    state: "verifying",
    message: "Menghubungkan ke backend…",
    models: {},
  });
  const [statusAttempt, setStatusAttempt] = useState(0);
  const [kind, setKind] = useState<Corruption>("gaussian_noise");
  const [level, setLevel] = useState(0);
  const [drawing, setDrawing] = useState<string | null>(null);
  const [hasDrawing, setHasDrawing] = useState(false);
  const [sample, setSample] = useState<Sample | null>(null);
  const [clearKey, setClearKey] = useState(0);
  const [sampleLoading, setSampleLoading] = useState(false);
  const [sampleError, setSampleError] = useState("");
  const [retry, setRetry] = useState(0);
  const sampleSequence = useRef(0);
  const hasLoadedSample = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    let timer: number;
    async function poll() {
      try {
        const next = await getStatus(controller.signal);
        if (controller.signal.aborted) return;
        setStatus(next);
        if (next.state === "verifying") timer = window.setTimeout(poll, 700);
      } catch {
        if (controller.signal.aborted) return;
        setStatus({
          state: "failed",
          message:
            "Backend tidak terhubung. Jalankan server Python, lalu coba lagi.",
          models: {},
        });
      }
    }
    void poll();
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [statusAttempt]);

  const input = useMemo(() => {
    // Retry intentionally creates a fresh request without changing the input pixels.
    void retry;
    if (status.state !== "ready" || (!drawing && !sample)) return null;
    return {
      source: sample ? ("mnist" as const) : ("canvas" as const),
      ...(sample ? { sample_index: sample.index } : { image: drawing! }),
      corruption: kind,
      level,
    };
  }, [drawing, sample, kind, level, status.state, retry]);
  const { result, loading, error, isPrevious } = useInference(input);
  const models: ModelMeta[] = status.models.pytorch ?? PLACEHOLDERS;
  const allMetadata = [
    ...(status.models.pytorch ?? []),
    ...(status.models.tensorflow ?? []),
  ];
  const ready = status.state === "ready";
  const predictionsAgree =
    result &&
    result.models.length === 6 &&
    new Set(result.models.map((model) => model.prediction)).size === 1;
  const isCorrupted = !!result && result.level > 0;
  const changedCount = result
    ? result.models.filter(
        (model) => model.prediction !== model.clean_prediction,
      ).length
    : 0;
  const resultsFor = (architecture: string) =>
    result?.models.filter((model) => model.architecture === architecture);

  const responseSetting = result
    ? result.level === 0
      ? "Tanpa gangguan"
      : `${CORRUPTIONS[result.corruption].label} · ${result.level.toLocaleString("id-ID", { maximumFractionDigits: 3 })} ${CORRUPTIONS[result.corruption].unit}`
    : "";
  const resultContext = !ready
    ? status.message
    : isPrevious
      ? `Hasil sebelumnya · ${responseSetting}${error ? " · pembaruan gagal" : " · memperbarui…"}`
      : error
        ? "Prediksi gagal. Coba lagi."
        : result
          ? `Hasil aktif · ${responseSetting}`
          : loading
            ? "Memproses masukan…"
            : "Gambar digit atau pilih contoh MNIST.";

  const invalidateSample = () => {
    ++sampleSequence.current;
    setSampleLoading(false);
    setSampleError("");
  };
  const clear = () => {
    invalidateSample();
    setSample(null);
    setDrawing(null);
    setHasDrawing(false);
    setClearKey((key) => key + 1);
  };
  const loadSample = async () => {
    const id = ++sampleSequence.current;
    setSampleLoading(true);
    setSampleError("");
    const index = hasLoadedSample.current
      ? Math.floor(Math.random() * 10000)
      : 0;
    try {
      const next = await getSample(index);
      if (id !== sampleSequence.current) return;
      hasLoadedSample.current = true;
      setSample(next);
      setDrawing(null);
      setHasDrawing(false);
      setClearKey((key) => key + 1);
    } catch (err) {
      if (id === sampleSequence.current)
        setSampleError(
          err instanceof Error ? err.message : "Sampel tidak dapat dimuat.",
        );
    } finally {
      if (id === sampleSequence.current) setSampleLoading(false);
    }
  };

  return (
    <>
      <a className="skip-link" href="#workspace">
        Langsung ke ruang eksperimen
      </a>
      <header className="sheet-header">
        <div className="sheet-title">
          <h1>CNN Lab</h1>
          <p>Satu tulisan, enam model · pengenalan digit MNIST</p>
        </div>
        <div
          className={`verification-badge ${status.state}`}
          aria-live="polite"
          title={status.message}
        >
          {ready ? (
            <TickMark />
          ) : status.state === "failed" ? (
            <CrossMark />
          ) : (
            <LoaderCircle size={22} className="spin" aria-hidden="true" />
          )}
          <span>
            <strong>
              {ready
                ? "Model terverifikasi"
                : status.state === "failed"
                  ? "Perlu perhatian"
                  : "Memverifikasi model"}
            </strong>
            <small>
              {ready
                ? "6 model · 60.000 prediksi cocok"
                : status.state === "failed"
                  ? "Periksa koneksi atau berkas model"
                  : "Memeriksa integritas & prediksi"}
            </small>
          </span>
        </div>
      </header>
      {status.state === "failed" && (
        <div className="error-banner page-banner" role="alert">
          <TriangleAlert size={18} aria-hidden="true" />
          <span>{status.message}</span>
          <button
            onClick={() => {
              setStatus({
                state: "verifying",
                message: "Menghubungkan ulang…",
                models: {},
              });
              setStatusAttempt((n) => n + 1);
            }}
          >
            Coba lagi
          </button>
        </div>
      )}
      {status.state === "verifying" && (
        <div className="startup-note" role="status">
          <LoaderCircle size={15} className="spin" aria-hidden="true" />
          {status.message}
        </div>
      )}
      <main className="workspace" id="workspace">
        <div className="input-column">
          <section className="writing-panel" aria-labelledby="canvas-title">
            <h2 id="canvas-title">Tulis satu angka</h2>
            <DigitCanvas
              clearKey={clearKey}
              sample={sample}
              hasDrawing={hasDrawing}
              onBegin={() => {
                invalidateSample();
                setSample(null);
                setDrawing(null);
                setHasDrawing(true);
              }}
              onComplete={(image) => setDrawing(image)}
            />
            <div className="canvas-actions">
              <button className="secondary-button" onClick={clear}>
                <Eraser size={17} aria-hidden="true" />
                Hapus
              </button>
              <button
                className="primary-button"
                onClick={() => void loadSample()}
                disabled={!ready || sampleLoading}
              >
                {sampleLoading ? (
                  <LoaderCircle size={17} className="spin" aria-hidden="true" />
                ) : (
                  <Shuffle size={17} aria-hidden="true" />
                )}
                Contoh MNIST
              </button>
            </div>
          </section>
          <RobustnessControls
            kind={kind}
            level={level}
            onKind={(value) => {
              setKind(value);
              setLevel(0);
            }}
            onLevel={setLevel}
          >
            <PredictionSummary
              models={models}
              result={result}
              isPrevious={isPrevious}
              loading={loading}
              context={resultContext}
              error={error}
              onRetry={() => setRetry((n) => n + 1)}
            />
          </RobustnessControls>
          <InputPreview
            result={result}
            loading={loading}
            isPrevious={isPrevious}
          />
        </div>
        <section className="results-column" aria-labelledby="comparison-title">
          <div className="comparison-toolbar">
            <h2 id="comparison-title">Jawaban enam model</h2>
            <p className={isPrevious ? "previous-results-label" : ""}>
              {result ? resultContext : "Arsitektur berbeda, masukan sama."}
            </p>
          </div>
          <div
            className="answer-head"
            role="group"
            aria-label="Dua asal pelatihan ditampilkan bersamaan"
          >
            <span>Arsitektur</span>
            <span>
              PyTorch <small>digit · probabilitas</small>
            </span>
            <span>
              TensorFlow <small>digit · probabilitas</small>
            </span>
          </div>
          <div
            className={`model-cards ${isPrevious ? "is-previous" : ""}`}
            data-result-state={
              isPrevious ? "previous" : result ? "current" : "empty"
            }
          >
            {models.map((meta, index) => (
              <ModelCard
                key={meta.architecture}
                meta={meta}
                index={index}
                results={resultsFor(meta.architecture)}
                loading={loading}
                isCorrupted={isCorrupted}
              />
            ))}
          </div>
          <div className="comparison-status" role="status" aria-live="polite">
            <p>
              {isPrevious ? (
                <span className="previous-results-label">{resultContext}</span>
              ) : loading ? (
                "Memperbarui keenam model…"
              ) : result ? (
                predictionsAgree ? (
                  "Keenam model memprediksi digit yang sama."
                ) : (
                  "Model menghasilkan prediksi berbeda pada masukan ini."
                )
              ) : ready ? (
                "Siap — tulis satu digit atau pilih contoh MNIST."
              ) : (
                "Masukan diproses setelah verifikasi selesai."
              )}
              {isCorrupted && !isPrevious && !loading && (
                <strong className="change-count">
                  {" "}
                  {changedCount === 0
                    ? "Tidak ada jawaban yang berubah oleh gangguan."
                    : `${changedCount} dari 6 jawaban berubah oleh gangguan.`}
                </strong>
              )}
            </p>
            {isCorrupted && (
              <p className="mark-legend">
                <span>
                  <TickMark /> sama seperti tanpa gangguan
                </span>
                <span>
                  <CrossMark /> berubah setelah gangguan
                </span>
              </p>
            )}
          </div>
          {(error || sampleError) && (
            <div className="error-banner" role="alert">
              <TriangleAlert size={18} aria-hidden="true" />
              <span>{error || sampleError}</span>
              <button
                onClick={() =>
                  error ? setRetry((n) => n + 1) : void loadSample()
                }
              >
                <RotateCcw size={15} aria-hidden="true" />
                Coba lagi
              </button>
            </div>
          )}
        </section>
      </main>
      <section className="detail-section" aria-labelledby="detail-title">
        <div className="detail-intro">
          <h2 id="detail-title">Rincian probabilitas</h2>
          <p>
            Sebaran softmax untuk digit 0–9 pada masukan yang sedang
            ditampilkan. Probabilitas adalah keyakinan model pada satu gambar,
            bukan akurasi penelitian.
          </p>
        </div>
        <div className="detail-grid">
          {models.map((meta) => (
            <ModelDetail
              key={meta.architecture}
              meta={meta}
              results={resultsFor(meta.architecture)}
            />
          ))}
        </div>
      </section>
      <section className="notes-section" aria-labelledby="notes-title">
        <h2 id="notes-title">Catatan demonstrasi</h2>
        <div className="notes-columns">
          <p>
            Gangguan diterapkan pada masukan model; pola acak dapat berubah saat
            level digeser. Tanda skala slider mengikuti level penelitian; nilai
            di antaranya untuk eksplorasi demo. Perubahan (pp) membandingkan
            probabilitas digit prediksi bersih yang sama sebelum dan sesudah
            gangguan.
          </p>
          <p>
            Semua model berjalan dengan ONNX Runtime di CPU. Label PyTorch /
            TensorFlow menunjukkan asal pelatihan, bukan perbandingan kecepatan
            framework. Waktu inferensi adalah waktu demo, bukan latensi GPU
            penelitian.
          </p>
          <p>
            Gambar tangan bukan distribusi MNIST. Sampel MNIST memiliki label
            asli; gambar kanvas tidak. Gangguan deterministik untuk input,
            jenis, dan level yang sama, tetapi bukan pengulangan evaluasi
            seluruh dataset penelitian.
          </p>
        </div>
        {allMetadata.some((model) => model.accuracy_note) && (
          <ul className="accuracy-notes" aria-label="Catatan akurasi ekspor">
            {allMetadata
              .filter((model) => model.accuracy_note)
              .map((model) => (
                <li key={`${model.architecture}-${model.origin}`}>
                  <strong>
                    {model.name} ·{" "}
                    {model.origin === "pytorch" ? "PyTorch" : "TensorFlow"}
                  </strong>{" "}
                  {model.accuracy_note}
                </li>
              ))}
          </ul>
        )}
        <details className="model-details">
          <summary>
            Detail model ekspor <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <div className="metadata-grid">
            {allMetadata
              .filter((model) => model.parameters > 0)
              .map((model) => (
                <div key={`${model.architecture}-${model.origin}`}>
                  <strong>
                    {model.name} ·{" "}
                    {model.origin === "pytorch" ? "PyTorch" : "TensorFlow"}
                  </strong>
                  <span>
                    Akurasi MNIST model ekspor:{" "}
                    {(model.test_accuracy * 100).toLocaleString("id-ID", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                    %
                  </span>
                  <span>
                    Seed {model.seed} ·{" "}
                    {model.parameters.toLocaleString("id-ID")} parameter
                  </span>
                </div>
              ))}
          </div>
        </details>
      </section>
      <footer className="site-footer">
        <span>CNN Lab · demonstrasi skripsi</span>
        <span>React + Python + ONNX Runtime · berjalan lokal</span>
      </footer>
    </>
  );
}

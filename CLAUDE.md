# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

"CNN Lab": a local, single-page thesis (skripsi) demo. The user draws a digit (or loads an MNIST test sample), and **six ONNX models** classify it: 3 architectures (`lenet5`, `custom` = Custom CNN V0, `resnet8`) × 2 training origins (`pytorch`, `tensorflow`). A slider applies Gaussian noise, Gaussian blur, or salt-and-pepper corruption. React/TypeScript frontend, FastAPI + ONNX Runtime (CPU) backend. UI strings and backend error messages are in **Indonesian**. Keep new user-facing text in Indonesian too.

`AGENTS.md` predates the implementation and says no source exists. That is out of date; `README.md` is the source of truth.

## Tooling

This project uses **uv** (`uv.lock`) for Python and **npm** (`package-lock.json`) for JS. Follow the project's tools; don't use conda or bun here.

```bash
uv sync --locked && npm ci            # install
npm run build                         # tsc + vite build → dist/ (served by FastAPI)
uv run uvicorn backend.app:app --host 127.0.0.1 --port 8000   # prod server, http://127.0.0.1:8000
npm run dev                           # Vite dev server on :5173, proxies /api → :8000 (backend must be running)
```

Checks:

```bash
uv run pytest tests/ -q                          # Python (excludes tests/browser)
uv run pytest tests/test_api.py::test_name -q    # single Python test
uv run ruff check backend tests && uv run ruff format --check backend tests
npm test -- --run                                # Vitest (src/**/*.test.tsx, jsdom)
npm test -- --run src/components/ModelCard.test.tsx   # single test file
npm run typecheck && npm run lint && npm run format:check
npm run test:browser                             # Playwright; needs prod server running on :8000 with a fresh build
```

Playwright uses `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` if set. Its output goes to the gitignored `artifacts/` folder. Ruff line length is 100.

## Architecture

**Startup verification gates everything.** On launch, `backend/app.py` `create_app()` runs `initialize` in a background thread. It builds the `ModelRegistry` (`backend/models.py`), which loads manifests, checks each ONNX file's SHA-256, and opens the sessions. It then runs `verify_bundle` (`backend/verification.py`): bit-identical golden preprocessing, golden logits within 1e-4, and all 10,000 exported test predictions matching per model (60,000 total). `app.state.status` moves through `verifying` → `ready` | `failed`. `/api/samples` and `/api/predict` return 503 unless the state is `ready`. Any exception during init counts as a failed verification. Because of this, tests run noticeably slow: startup re-evaluates the full test set.

**`demo_export/` is a read-only copy of the thesis export bundle.** Never modify, add, or regenerate files in it; verification depends on its bytes, and docs confirm the inventory stays unchanged. Custom-model files live at the bundle root (`manifest.json`, `golden.npz`, `prediksi_uji.npz`). LeNet-5 and ResNet-8 live in `banding_arsitektur/` (`manifest_banding.json`, `golden_banding.npz`, `prediksi_banding.npz`). Manifest keys are Indonesian (`berkas`, `akurasi_uji`, `catatan_akurasi`, …). The custom-vs-banding path/key branching is duplicated in `models.py` and `verification.py`.

**Preprocessing reuses the thesis reference.** `backend/preprocessing.py` lazily loads `demo_export/preprocess_ref.py` for `normalize` and `corrupt`, so the demo matches research preprocessing exactly. `prepare_canvas` converts the canvas PNG to MNIST-like 28×28 raw pixels. `LIMITS` sets the per-corruption maxima (noise 0.3, blur 1.5, s&p 0.2); request validation in `app.py` enforces them. Tensors are NHWC internally and transposed to NCHW (`[N,1,32,32]`) for ONNX.

**One request → all six models on the same tensor.** `InferenceService.evaluate` (`backend/service.py`) normalizes and corrupts once, then runs all six sessions on identical bytes. It caches clean-baseline results (LRU of 32, keyed by SHA-256 of the raw input). At level 0 it reuses the baseline, including its original timing. The response carries per-model `probabilities`, `clean_probabilities`, predictions, `inference_ms`, plus clean/corrupted 32×32 preview PNGs. The request has no origin selector, and tests assert this.

**Frontend.** `src/App.tsx` owns the input source (canvas | MNIST sample) and corruption state. `src/useInference.ts` issues predictions using a sequence counter plus `AbortController`, so stale responses are dropped and the previous results stay displayed (labelled "Hasil sebelumnya") while a request is pending. `src/api.ts` is a thin fetch wrapper that surfaces the backend's `detail` string. Components: `DigitCanvas` (single-pointer ownership, interrupted gestures), `RobustnessControls`, `ModelCard` (one per architecture, both origins side by side), `PredictionSummary` (compact mobile view with retry), `InputPreview`. FastAPI serves `dist/` in production, so rebuild before browser tests.

## Scientific-integrity constraints

These are deliberate and tested/documented. Preserve them when changing the UI or copy:
- Do not present ONNX CPU timings as a PyTorch-vs-TensorFlow speed comparison or as thesis GPU latency.
- Softmax probabilities are not accuracy or calibrated confidence. The "pp" delta compares the probability of the *clean* predicted digit before and after corruption.
- Preserve the manifest `catatan_akurasi` notes (e.g. TF LeNet-5 98.51% vs 98.52%) in the interface.
- No retraining, no thesis-file edits, and no research memory charts or historical summary claims.
- Keep the server on loopback; the demo must run offline (fonts are local via `@fontsource`).

## Supporting docs

- `design-system/cnn-thesis-demo/MASTER.md`: UI design decisions.
- `docs/superpowers/specs/` and `docs/superpowers/plans/`: approved design and implementation plans.
- `docs/verification.md`: latest verification results and known limits.
- `docs/reviews/`: design audits.

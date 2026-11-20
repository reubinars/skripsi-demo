# CNN Lab — Demo Skripsi

A local, single-page thesis demo built with React, TypeScript, FastAPI, and ONNX Runtime. Draw one digit and compare **LeNet-5, Custom CNN V0, and ResNet-8** on the same input. Use the robustness slider to introduce Gaussian noise, Gaussian blur, or salt-and-pepper corruption.

The interface uses Indonesian labels. **PyTorch-trained and TensorFlow-trained results appear together inside each architecture card**, with no selector or tabs. All six exports execute through ONNX Runtime on CPU.

## Model source

The models were trained and exported with code from the private thesis repository [reubinars/skripsi](https://github.com/reubinars/skripsi), tag [`demo-export-v1`](https://github.com/reubinars/skripsi/tree/demo-export-v1) (export tools in `demo/tools/`). `demo_export/` is a byte-identical copy of that bundle. The bundle itself is stored only in this repository.

## Setup

Requirements: Python 3.11+, [uv](https://docs.astral.sh/uv/), and Node.js 22.12+ (Node 24 recommended). Initial installation requires internet access. Run from the repository root:

```bash
uv sync --locked
npm ci
npm run build
uv run uvicorn backend.app:app --host 127.0.0.1 --port 8000
```

Open **http://127.0.0.1:8000**. Startup verifies all six models against the copied export fixtures. Wait for **Model terverifikasi** before using MNIST examples or predictions. Integrity or parity failures block inference; restore the original bundle and restart the server to reverify.

After installation and build, run without network access:

```bash
.venv/bin/python -m uvicorn backend.app:app --host 127.0.0.1 --port 8000
```

All model files and fonts are local. No external APIs, GPU, PyTorch, TensorFlow, database, or account is required at runtime. Keep the server bound to loopback; public hosting is outside this demo's scope.

## Development

Start the API as above, then in another terminal:

```bash
npm run dev
```

Open the Vite URL (normally http://127.0.0.1:5173). Vite proxies `/api` to port 8000. Rebuild and restart Python when testing a changed production build. Backend development can use Uvicorn's `--reload` option; each restart reruns verification.

## Using the demo

1. Draw a single digit with the mouse or touch. Predictions update after each stroke. **Contoh MNIST** provides keyboard-accessible real test examples; the first is sample #0, and subsequent samples are random.
2. Compare the three architecture cards: each pairs PyTorch and TensorFlow predictions with a ten-digit probability table. Each origin also has its own clean baseline and demo CPU timing.
3. Select Noise, Blur, or Salt & pepper, then move the slider. All six models receive the same corrupted tensor. While an update is pending, the previous results and previews remain visible with their original settings and an explicit **Hasil sebelumnya** label. Use the reset icon to return intensity to zero.
4. Inspect **Yang dilihat model** to see the actual clean/corrupted 32×32 inputs. **Hapus** clears the input, previews, and predictions; corruption settings are retained.
5. On mobile/tablet, **Ringkasan prediksi** beside the slider shows all six predictions together and offers retry if inference fails. Detailed cards remain below.
6. Read **Prediksi sama / berbeda** within each card to compare its two origins. Expand the inline model details for all six exported-model accuracies and provenance notes.

Noise uses σ 0–0.3, blur σ 0–1.5, and salt-and-pepper fraction 0–0.2. Slider marks indicate thesis-tested levels. Intermediate values are exploratory demo settings. Corruption is deterministic for the same input/type/level; changing level can change its random pattern.

## Checks

```bash
uv run pytest tests/ -q
uv run ruff check backend tests
uv run ruff format --check backend tests
npm test -- --run
npm run typecheck
npm run lint
npm run format:check
npm run build
```

Python tests cover bit-identical golden preprocessing, golden logits below `1e-4` error, all 60,000 exported predictions, manifest accuracy, SHA-256 checks, transformed MNIST canvas accuracy ≥98%, shared-input inference, request validation, and failed-verification handling. React tests cover stale responses, previous-result retention, clear/new-source behavior, single-pointer ownership, interrupted gestures, compact summary/retry states, keyboard-accessible sample actions, and control labels.

With the production server running, browser checks use Chromium:

```bash
npx playwright install chromium
npm run test:browser
```

If using an existing compatible Chromium installation, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to its executable. Browser checks exercise real drawing and models, all corruption types, both origins simultaneously, synthesized two-finger input, retained/error results, mobile summary/retry, reduced motion, keyboard sample input, and layouts at 1440, 1024, 768, and 375 pixels plus landscape. Screenshots are saved under ignored `artifacts/`.

## Project structure

- `src/`: React workspace, canvas, corruption controls, model cards, request coordination, and CSS.
- `backend/`: image preprocessing, model sessions, artifact verification, inference service, and HTTP API.
- `demo_export/`: unchanged copy of the thesis's portable export bundle, including models, manifests, and test fixtures.
- `tests/`: Python behavior tests and Playwright browser tests. React tests live alongside frontend modules.
- `design-system/cnn-thesis-demo/MASTER.md`: curated UI/UX Pro Max design decisions.
- `docs/superpowers/`: approved design and implementation plan.

## Scientific interpretation

The demo evaluates one image at a time. Softmax probabilities are not accuracy or calibrated certainty, and handwritten canvas input differs from MNIST. Predictions can be confidently wrong. The probability change in **pp** compares the probability of the *clean predicted digit* before and after corruption, even if the top corrupted prediction changes.

The exported models use illustrative seeds: Custom V0 seed 2, LeNet-5 seed 4, ResNet-8 seed 5. Their test accuracies describe those particular exports, not research medians across runs. The TensorFlow-trained LeNet-5 export has 98.51% FP32 accuracy versus 98.52% in the historical GPU evaluation; its manifest note is preserved in the interface.

ONNX Runtime CPU timings describe demo inference, including Python conversion overhead, and must not be presented as a PyTorch-versus-TensorFlow speed comparison or thesis GPU latency. The clean-baseline cache reuses its original timing when intensity is zero. Single-image corruption uses the exported reference function but does not replay the full-dataset research noise sequence or measure full-dataset corrupted accuracy.

The app imports only the copied bundle. No thesis files are edited and no retraining is performed. Research memory charts and historical summary claims are intentionally excluded from this interface.

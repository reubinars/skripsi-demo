# Thesis Demo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Deliver one offline-capable workspace for drawing digits, comparing three CNNs, and adjusting input corruption.

**Architecture:** React sends a shared image and corruption settings to FastAPI. Python normalizes the image with the exported reference, creates one corrupted tensor, and evaluates three ONNX Runtime CPU sessions for the selected training origin. The backend serves the built frontend locally.

**Tech Stack:** React, TypeScript, Vite, FastAPI, ONNX Runtime, NumPy, Pillow; pytest, Vitest/Testing Library, and browser checks.

**Spec:** `docs/superpowers/specs/2026-11-17-thesis-demo-design.md` (approved).

## Global Constraints

- All writes stay in `/home/reubinars/projects/skripsi-demo`; the thesis repository is read-only.
- One workspace combines handwritten-digit recognition, comparison of three architectures, and interactive corruption testing. There are no feature tabs.
- Copy the released `demo_export/` bundle into this repository without modifying its contents.
- Apply corruption to normalized NHWC data, then transpose to float32 NCHW for inference. Apply softmax once to logits.
- Default to PyTorch training origin; keep exactly three model cards visible. Both origins execute in ONNX Runtime.
- Noise σ 0–0.3, blur σ 0–1.5, salt-and-pepper fraction 0–0.2; zero bypasses corruption.
- Never label confidence as accuracy. Keep original research metrics distinct from exported-model accuracy and demo timing.
- No training, thesis edits, public deployment, or external runtime services.

## Review Focus

- Clearing or redrawing while inference is pending must invalidate the pending result (Task 3).
- Off-center, tiny, blank, or transparent drawings must normalize correctly or show a useful empty-input message (Task 1).
- Fast slider/origin changes must keep results and previews tied to the latest request (Task 3).
- Missing/tampered models or failed golden parity must block inference with an actionable status (Tasks 1–2).
- Keyboard and narrow-screen users must have sample input and accessible sliders without overflow (Tasks 3–4).

## File Structure and Interfaces

- `backend/preprocessing.py`: canvas conversion, reference normalization/corruption wrappers.
- `backend/models.py`: manifest registry, cached CPU sessions, stable softmax.
- `backend/verification.py`: hash, golden-array, and full-test-set parity checks.
- `backend/service.py`: shared clean/corrupted evaluation and MNIST samples.
- `backend/app.py`: request validation, API, startup verification, static serving.
- `src/components/{DigitCanvas,RobustnessControls,ModelCard,InputPreview}.tsx`: focused UI components.
- `src/{App.tsx,api.ts,types.ts,styles.css}`: workspace, typed API, semantic styling.
- `tests/`: Python fixture, preprocessing, inference, and endpoint regressions.
- `src/*.test.tsx`: frontend interaction regressions.
- `pyproject.toml`, `uv.lock`, `package.json`, `package-lock.json`, `vite.config.ts`, TypeScript/lint/formatter configuration, `.gitignore`, `README.md`: reproducible local toolchain.

Contract: `GET /api/status` returns verification state, error summary, and model metadata by origin; `GET /api/samples/{index}` returns a 28×28 MNIST image and true label; `POST /api/predict` accepts `{image: string, source: 'canvas'|'mnist', origin: 'pytorch'|'tensorflow', corruption: 'gaussian_noise'|'gaussian_blur'|'salt_pepper', level: number}`. Images are PNG data URLs; MNIST mode requires a server-issued sample index instead of trusting client image dimensions. Prediction response contains three model results with ten clean/corrupted probabilities, top digits, CPU timing, clean/corrupted preview images, and a clean-input digest. Frontend owns request sequence IDs and discards stale responses.

### Task 1: Verified model and preprocessing core

**Files:** `backend/{__init__,preprocessing,models,verification}.py`, `tests/test_preprocessing.py`, `tests/test_models.py`, `tests/test_verification.py`, dependency configuration, copied `demo_export/`.

**Interfaces:** `prepare_canvas(image: Image.Image) -> np.ndarray` returns raw uint8 28×28; `normalize(raw: np.ndarray) -> np.ndarray` returns normalized NHWC; `corrupt(image: np.ndarray, kind: str, level: float) -> np.ndarray`; `ModelRegistry.predict(architecture: str, origin: str, tensor: np.ndarray) -> np.ndarray` returns probabilities; `verify_bundle(registry: ModelRegistry) -> dict` returns verification report.

- [x] Copy the export bundle into this repository and compare a sorted SHA-256 inventory of all source/copy files. Do not execute code from the thesis checkout or write there.
- [x] Add local dependency manifests and test configuration; install isolated dependencies and retain lockfiles.
- [x] Write tests before implementation: golden raw preprocessing is `np.array_equal` to golden input; blank canvas is rejected; translated digit remains centered without wrapped pixels; transparent backgrounds composite correctly; zero corruption equals input; nonzero corruption is deterministic.
- [x] Run `uv run pytest tests/test_preprocessing.py -q`; confirm failures arise from missing implementation.
- [x] Implement canvas preprocessing and import the unchanged copied reference through a wrapper. Validate corruption bounds and preserve float32 outputs.
- [x] Write model tests: all six hashes match manifests, golden logits differ by less than `1e-4`, softmax sums to one, and each model's 10,000 predictions match its exported fixture exactly. Include missing/tampered-artifact failures and transformed-MNIST canvas accuracy ≥98% for the primary Custom model.
- [x] Implement manifest-driven registry and batched verification, inspecting actual NPZ keys before binding fixtures. Distinguish initialization errors from completed checks. Keep all six sessions cached and CPU-only.
- [x] Run `uv run pytest tests/test_preprocessing.py tests/test_models.py tests/test_verification.py -q`; require all tests to pass. Commit if this workspace has a writable Git repository; otherwise retain files without initializing Git solely for this plan.

### Task 2: Local inference API

**Files:** `backend/{service,app}.py`, `tests/test_api.py`.

**Interfaces:** HTTP contract above; `InferenceService.evaluate(raw, origin, corruption, level) -> dict` consumes Task 1 and returns clean/corrupted results for all three models. Cache only a bounded number of clean baselines keyed by raw input digest and origin.

- [x] Write endpoint tests using FastAPI TestClient: valid canvas/sample requests return three models and 10 probabilities each; all models receive identical tensor bytes; zero corruption matches the clean baseline; metadata preserves the TF LeNet-5 FP32 distinction.
- [x] Add invalid-request cases: nonfinite/out-of-range levels, unknown origin/type, oversized image, corrupt PNG, blank canvas, invalid sample index, and failed verification. Assert 4xx/503 responses with readable messages, never fabricated predictions.
- [x] Run `uv run pytest tests/test_api.py -q` and confirm the tests fail before implementation.
- [x] Implement schemas, request-size and decoded-image limits, startup verification status, sample selection, and prediction response generation. Run verification off the async event loop so status can report progress; do not allow inference until it passes.
- [x] Add same-origin production static serving with API routes registered before the SPA fallback. Keep inference timing clearly CPU demo timing.
- [x] Run `uv run pytest tests/ -q`; require all tests to pass.

### Task 3: Unified React workspace

**Files:** `src/`, Vite and TypeScript configuration, frontend dependency manifests, local font assets, `design-system/cnn-thesis-demo/MASTER.md`.

**Interfaces:** `api.ts` implements the HTTP contract; `App.tsx` owns image, selected origin, corruption, level, verification, and active-request state. Model cards consume one response atomically.

- [x] Persist the curated design direction from the approved spec; use UI/UX Pro Max React stack guidance. Do not persist the irrelevant generated marketing layouts.
- [x] Add Vitest/Testing Library tests for empty/reset states, latest-response-wins behavior, clear during pending inference, origin switching, and labeled keyboard-operable controls; confirm failure before implementing the relevant behavior.
- [x] Implement responsive one-page layout with canvas at left and three cards at right, local Fira fonts, semantic tokens, and Indonesian labels. Show true labels only for MNIST samples; make sample selection keyboard accessible.
- [x] Implement pointer drawing with pointer capture and normalized coordinates, inference on stroke end, sample loading, shared corruption selector, marked slider ranges, and reset. Debounce slider requests; abort/invalidate pending requests on new input or clear.
- [x] Render clean/corrupted previews and model predictions together, clean baseline, probability change, ten labeled probability bars, training-origin metadata, and truthful CPU timing. Implement loading, verification failure, and retry states without stale results being presented as current.
- [x] Run `npm test -- --run`, `npm run typecheck`, and `npm run build`; require passing tests, no type errors, and a generated `dist/`.

### Task 4: Integration, review, and local handoff

**Files:** `README.md`, final integration fixes in owning modules, browser regression scripts if needed.

- [x] Launch the API and frontend locally and test drawing, MNIST sample selection, all three corruption types, zero reset, and both training origins against real models.
- [x] Check desktop 1440px, tablet 768px, mobile 375px, landscape, keyboard focus, and reduced motion. Verify no horizontal overflow; distinguish unperformed checks in the final report.
- [x] Write verified install/start/build/test instructions, provenance and limitations, artifact verification behavior, and offline usage after initial installation. Explain the six exported models and three displayed architectures.
- [x] Run the final Python suite, frontend suite, typecheck, configured formatter/linter checks, and production build. Recompare copied bundle hashes to ensure artifacts were not modified.
- [x] Request one independent implementation review under the requesting-code-review skill; fix material findings and rerun affected checks.
- [x] Report the runnable local URL, commands, validation results, and remaining limits. Do not publish externally.

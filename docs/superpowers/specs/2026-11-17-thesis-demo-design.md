# Thesis demo design

Status: proposed for user review; no application implementation yet.

## Intent and agreed scope

Build a local thesis demonstration in React with a Python backend and ONNX Runtime. One workspace combines handwritten-digit recognition, comparison of three architectures, and interactive corruption testing. There are no feature tabs. All writes stay in `/home/reubinars/projects/skripsi-demo`; the thesis repository is read-only.

The presenter draws once and sees LeNet-5, Custom CNN V0, and ResNet-8 respond to the same image. Moving the robustness slider changes the shared input and updates all three predictions. The purpose is to demonstrate behavior during a thesis presentation.

## Approaches

- **Selected:** React frontend and Python/ONNX Runtime backend. Supports the requested unified canvas, comparison layout, and corruption interaction, with reference preprocessing retained in Python.
- **Considered:** Gradio, as suggested by the source brief. Faster setup, but less control over the requested interface. The user chose React and Python instead.
- **Not selected:** browser-only ONNX inference. Would require porting and independently verifying preprocessing; the user specified a Python backend.

## Proposed visual direction

UI/UX Pro Max searches identified Swiss Modernism and a data dashboard style as useful references. Their generated marketing page patterns do not fit this application and are excluded. This design is a curated proposal, not an unmodified generated template.

Use an off-white background, white panels, navy text, blue primary actions, and amber corruption accents. Use Fira Sans for interface text and Fira Code for numbers, bundled locally for offline use. Keep borders thin, shadows restrained, spacing generous, and probabilities easy to compare. Interface copy defaults to Indonesian as an assistant proposal.

On desktop, a compact header names the demo and exposes the shared training-origin selector. The working area places the canvas and corruption controls on the left, with three equal model cards across the right. Each card shows architecture, predicted digit, softmax percentage, clean baseline, change from baseline, and a compact distribution over digits 0–9. Never label confidence as accuracy.

Below the canvas, show clean and corrupted 32×32 model-input previews. Put a corruption-type selector above a labeled intensity slider, with a reset action. A small MNIST sample action provides a reproducible input and a keyboard-accessible alternative to drawing. Use sample labels only when the source is MNIST.

At narrow widths, stack the canvas and model cards without horizontal scrolling. Provide visible keyboard focus, labeled controls, text alongside status colors, at least 44px touch targets, and reduced-motion support. Loading, empty-canvas, backend-unavailable, and verification-failure states must be explicit.

## Model selection and inference

Assistant proposal: one global selector chooses PyTorch-trained models (default) or TensorFlow-trained models, keeping exactly three architecture cards visible. Load all six ONNX sessions once using the CPU provider. The selector identifies training origin; both choices execute in ONNX Runtime.

Copy the released `demo_export/` bundle into this repository without modifying its contents. The app must run without importing the thesis repository or retraining. Metadata comes from the copied manifests: Custom V0 seed 2, LeNet-5 seed 4, ResNet-8 seed 5. Preserve the TensorFlow LeNet-5 distinction between 98.51% exported FP32 accuracy and 98.52% historical GPU accuracy.

Canvas preprocessing: composite transparency, grayscale, invert dark-on-light strokes, reject blank input, crop the digit, preserve aspect ratio within 20×20, center in 28×28 by mass using zero-filled translation, then call the unchanged exported reference padding/normalization. MNIST inputs bypass canvas-specific cropping and centering. Apply corruption to normalized NHWC data, then transpose to float32 NCHW for inference. Apply softmax once to logits.

Use the same processed tensor for all three selected models. Compute clean predictions and corrupted predictions; cache the clean baseline while only intensity changes. Recompute after drawing ends or a sample, origin, or corruption setting changes. Debounce slider requests and discard stale responses using request sequence identifiers. Clear resets the canvas, previews, and results together.

## Robustness controls

Assistant proposals: default to Gaussian noise; slider ranges are noise σ 0–0.3, blur σ 0–1.5, and salt-and-pepper fraction 0–0.2. Display actual units and mark the thesis-tested levels. Zero bypasses corruption. Intermediate values are interactive demo settings, not additional research measurements.

Use the unchanged reference corruption function, including its deterministic condition-derived random seed. The same input, type, and level reproduce the same result. Different levels can use different random patterns; do not imply a fixed nested noise pattern. Compute the corrupted image once per request. Preview its actual normalized tensor with a reversible display mapping. This single-image demonstration is not a full-dataset accuracy evaluation or an exact replay of the research's dataset-wide random sequence.

## Proposed implementation boundaries

Assistant choices: React with TypeScript and Vite; Python with FastAPI, NumPy, Pillow, and ONNX Runtime. Keep frontend under `src/`, backend under `backend/`, model fixtures under `demo_export/`, and tests under `tests/`. Production serves the built frontend and API from one local Python process; development uses a frontend API proxy. No external services, accounts, database, or runtime font CDN are needed.

Provide endpoints for model metadata/verification state, prediction, and MNIST sample selection. Validate image dimensions, payload sizes, origin, corruption types, finite levels, and allowed ranges. Return both baseline and corrupted probabilities and the input previews. Restrict asset/model paths to server-owned configuration. State and uploaded drawings stay in memory.

## Verification and truthful presentation

Before displaying a verified status, check ONNX hashes, bit-identical golden preprocessing, golden logits within the exported tolerance, and all 10,000 clean MNIST predictions against exported fixtures for all six models. Report verification progress and failures; block inference if artifact integrity or parity fails. Keep canvas preprocessing tests separate from artifact verification, including blank images, off-center strokes, and the source brief's transformed-MNIST test.

Add regression checks for shared corruption inputs, zero-strength identity, probability normalization, out-of-order responses, reset behavior, and invalid requests. Check desktop/mobile layouts and keyboard use. Document installation, checks, build, and offline startup in README.

Predictions are illustrative. A canvas drawing has no known ground-truth label. Any displayed CPU timing is demo inference time, not a framework runtime comparison or thesis GPU latency. Research medians and individual exported-model accuracy must remain distinct. Avoid adding research memory charts from the stale exported summary; corrected research analysis is outside this initial interface.

## Non-goals and remaining choices

No training, thesis edits, public deployment, framework speed benchmark, full-dataset corruption job, or research-results dashboard. No separate feature pages. Minor spacing, icons, API schemas, exact responsive breakpoints, and dependency versions are left to implementation. User review should confirm the unified layout and proposed defaults: Indonesian labels, shared training-origin selector, and three corruption types.

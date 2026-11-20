# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: the thesis (skripsi) author, presenting live at their thesis defense. They drive the demo from a laptop projected onto a large screen. The examining committee watches from a distance and does not operate it.

Secondary (inferred from the existing build, not confirmed as a priority): anyone running the demo locally afterward on a laptop, tablet or phone.

## Product Purpose

CNN Lab is a local, single-page demonstration of the thesis's exported MNIST digit classifiers. The presenter draws a digit or loads a real MNIST test sample. Six models classify the same input at once: three architectures (LeNet-5, Custom CNN V0, ResNet-8), each trained in PyTorch and in TensorFlow. A robustness control applies Gaussian noise, Gaussian blur, or salt-and-pepper corruption to the shared input.

Success at the defense: the committee can follow, from across the room, both the architecture comparison and the PyTorch-vs-TensorFlow comparison, which matter equally. The demo should feel engaging to watch, not like a generic dashboard.

## Positioning

The demo runs the thesis's own exported models, verified at startup against the original export bundle (golden preprocessing, golden logits, and all 60,000 exported test predictions). It shows real behaviour of those specific exports, not a re-implementation or mock.

## Operating Context

- Live presentation on a projector or large screen; the presenter talks while drawing and moving the slider.
- Runs fully offline on the presenter's laptop: FastAPI + ONNX Runtime on CPU, bound to 127.0.0.1, with local fonts.
- Startup verification takes a moment; the UI must show progress and block inference until the models are verified.

## Capabilities and Constraints

- Input: freehand canvas drawing (mouse/touch) or MNIST test samples (#0 first, then random).
- Corruptions: noise σ 0–0.3, blur σ 0–1.5, salt-and-pepper fraction 0–0.2. Slider marks show thesis-tested levels; intermediate values are exploratory.
- Every request returns all six results atomically, plus the clean and corrupted 32×32 model inputs, per-model clean baselines, and CPU timings.
- The `demo_export/` bundle is read-only. No retraining, no thesis-file edits.
- UI copy is currently Indonesian. The user said the name, language and visuals are not binding; changing copy still needs their approval.

## Brand Commitments

None binding. "CNN Lab" is the current name and may change.

## Evidence on Hand

- Six verified ONNX exports with manifest accuracies (e.g. Custom V0 PyTorch 99.25%, TensorFlow 99.29%) and provenance notes, in `demo_export/`.
- MNIST test set (10,000 images) for the sample input.
- No thesis-wide statistics, research charts, or historical summary claims are part of this demo, and none may be invented.

## Product Principles

1. Truth over spectacle: never imply accuracy, calibration or speed claims the exports do not support. Softmax is not accuracy; CPU timing is not a framework speed comparison.
2. Legible from the back of the room: the key result of every interaction must read at projector distance.
3. Same input, six models: the shared-input comparison is the core idea and should be visible, not just stated.
4. Architecture and framework comparisons get equal weight.
5. The presenter stays in control: no autoplay or motion that competes with what they are saying.

## Accessibility & Inclusion

Keep the existing commitments: visible keyboard focus, labelled controls, text alongside status colours, 44px touch targets, and reduced-motion support.

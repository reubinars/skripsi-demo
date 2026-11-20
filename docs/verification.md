# Implementation verification — 2026-11-17

The unified React/FastAPI/ONNX Runtime demo was implemented in the dedicated `skripsi-demo` workspace. The thesis repository was read-only; no training was performed.

## Results

- `uv run pytest tests/ -q`: **35 passed**.
- `npm test -- --run`: **9 passed** (including paired-framework rendering).
- `npm run test:browser` with an existing compatible Chromium executable: **7 passed**.
- TypeScript checking, production build, ESLint, Prettier check, Ruff lint, and Ruff format check passed.
- All six exported models matched their prediction fixtures on 10,000 MNIST inputs each: **60,000 matching predictions**.
- Golden preprocessing was bit-identical; golden logits met the `<1e-4` tolerance.
- The transformed-MNIST canvas test met the ≥98% accuracy threshold for the primary Custom model.
- The copied bundle inventory matched all **30 original files**, with no additions or byte changes, after final browser inference.

## Browser coverage

Chromium exercised real mouse drawing, MNIST sample input, all three corruption types, simultaneous PyTorch/TensorFlow training-origin results, clear/reset behavior, keyboard activation of sample input, and reduced motion. Checked 1440×1100, 1024×900, 768×1024, 375×812, and 812×375 layouts without horizontal page overflow. Screenshots: `artifacts/cnn-lab-1440.png` and `artifacts/cnn-lab-375.png` (ignored local artifacts).

## Independent review

A read-only reviewer found three issues. Regression tests reproduced them before fixes:

1. Literal JSON NaN/Infinity levels produced 500 errors; sanitized validation errors now return readable 422 responses.
2. NaN golden evidence could bypass the tolerance comparison; nonfinite evidence now fails verification.
3. Reference preprocessing loaded before guarded startup; lazy loading now reports missing/malformed references through failed verification and blocks inference. Reference loading uses the selected bundle and creates no bytecode inside it.

All findings were addressed in one fix pass; the full suites and real browser checks passed afterward. Teal text was also darkened to meet the intended normal-text contrast threshold.

## Limits

No Safari/Firefox validation, physical touch-device testing, or screen-reader session was performed. Browser testing used desktop Chromium with responsive viewports. The handwriting test is a controlled MNIST transformation check, not a guarantee for arbitrary handwritten inputs. This demo does not evaluate full-dataset corrupted accuracy or benchmark framework runtimes. Nothing was published externally.

## Paired-origin update

The interface now has three architecture columns with both origins visible in each card. Prediction requests have no origin selector field and return all six results atomically. Backend regression tests verify six unique architecture/origin combinations, identical clean and corrupted tensor bytes across all six sessions, and reuse of the six-entry clean baseline cache. React tests verify independently labeled predictions, distributions, baselines, timings, and absence of an origin selector. The independent update review found no functional defects; its browser-test gap was fixed by requiring successful corruption responses and six matching displayed predictions.

## Emil design-engineering polish

A bounded visual pass consolidated obsolete single-origin CSS, tightened card/control spacing, improved surfaces and numerical hierarchy, and centered mobile model previews. Buttons have120ms fine-pointer press feedback; hover states are pointer-gated, keyboard interactions remain immediate, reduced motion removes movement, and details now use an opening chevron. Waiting states are neutral and actual prediction agreement is green.

Validation:9 React tests,7 real Chromium tests, production build/type checking, ESLint and Prettier passed. Additional browser checks verified pointer press transforms, no keyboard press animation, instant keyboard details state, reduced motion, and emulated touch selection. Long-label stress checks passed at320,375,650,651,768,950,1024,1200,1201,1280,1350 and1440px. A2px clipping issue identified by review was reproduced and fixed using card-width container queries. Backend and model artifacts were unchanged. The local server was left running per the user's request.

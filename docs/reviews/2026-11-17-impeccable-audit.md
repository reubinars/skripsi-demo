# Impeccable audit — CNN Lab

Date: 2026-11-17. Target: `src/App.tsx` and the served interface at `http://127.0.0.1:8000`. Mode: **Operate**. Scope: read-only design/technical audit; no application source, model artifacts, or thesis files changed. The existing local server was preserved.

## Implementation integrity verdict

**Pass for coherent product-specific implementation.** The architecture columns pair training origins explicitly, use one input and corruption control, expose real normalized image previews, and distinguish demo ONNX CPU timing from research metrics. Layout and color support the actual comparison task. The bundled source detector returned `[]` (zero findings); that result does not cover browser-only usability and gesture issues below.

## Audit health

| Dimension | Score | Evidence |
| --- | ---: | --- |
| Accessibility | 3/4 | Labeled native controls, semantic probability tables, focus and reduced-motion handling; one unsupported ARIA grouping label remains. No definitive axe violations in checked states. |
| Performance | 3/4 | Local assets, ~247kB JS/~77.9kB gzip, bounded animations and debounced requests. Clearing every result during updates degrades perceived continuity. |
| Theming | 3/4 | Consistent intentional light theme with semantic state/framework colors; some palette literals remain outside shared tokens. Dark mode was not a requirement and is not treated as a defect. |
| Responsive design | 2/4 | Desktop/mobile layout works, native slider responds to synthesized touch; paired mobile feedback is far from controls, and multi-touch corrupts canvas strokes. |
| Implementation integrity | 4/4 | Clear architecture/origin ownership and honest UI labels; source detector clean; no interchangeable marketing content or invented results. |
| **Total** | **15/20** | **Good — address interaction hardening and mobile feedback.** |

Severity counts: P0=0, P1=0, P2=3, P3=1. These scores are audit judgments, not a WCAG certification or performance benchmark.

## Findings

### P2 — Additional touch contacts corrupt the drawing

- **Location:** `src/components/DigitCanvas.tsx:45–73`.
- **Category:** Responsive design / implementation integrity.
- **Evidence:** Chromium CDP synthesized a primary stroke, then a second contact and movement. Both pointer IDs reach the same `drawing` boolean and path. A pixel at canvas center changed from white `[255,255,255,255]` to stroke color `[23,32,51,255]`, producing an unintended diagonal between contacts. Releasing the secondary contact set `drawing=false`; subsequent primary movement was observed in the pointer trace but left the expected continuation pixel white.
- **Impact:** A second finger can change the digit and end the intended stroke while the first finger is still down.
- **Standard:** Pointer ownership/gesture robustness; no specific WCAG violation asserted.
- **Recommendation:** Track one active pointer ID. Ignore additional pointer downs and moves; complete/cancel only for the active pointer. Reset ownership on matching up/cancel and lost capture.
- **Suggested command:** `$impeccable harden`.
- **Artifacts:** `artifacts/impeccable-audit/touch-canvas.json`, `multi-touch.png`.

### P2 — Mobile corruption controls are separated from the predictions

- **Location:** `src/App.tsx:245–379` (stacked input/results structure); responsive layout in `src/styles.css`.
- **Category:** Responsive design / task usability.
- **Evidence:** At 375×812, the slider begins at document y=937 and the first predicted digit at y=1340, a 403px separation. The full page is 4215px tall. The other architecture predictions are farther below.
- **Impact:** Adjusting corruption while watching all six predictions requires repeated scrolling. This is primarily a secondary mobile-use issue; the desktop thesis-presentation layout remains substantially clearer.
- **Standard:** Usability finding, not an asserted WCAG failure.
- **Recommendation:** Keep the full paired architecture cards, but add a compact mobile prediction summary adjacent to or pinned with the corruption controls. Ensure any pinned region does not obscure focus or input controls.
- **Suggested command:** `$impeccable adapt`.
- **Artifacts:** `artifacts/impeccable-audit/results.json`, `mobile.png`.

### P2 — Each slider update removes the comparison until inference finishes

- **Location:** `src/useInference.ts:13–15`; `src/components/InputPreview.tsx`.
- **Category:** Perceived performance / state continuity.
- **Evidence:** Changing intensity after a successful prediction immediately replaced all six digits with em dashes and removed both input preview images. The status read `Memperbarui keenam model…`. Requests are debounced by 180ms, so repeated slider movement keeps the comparison empty until the user pauses.
- **Impact:** The presenter loses the visual baseline while demonstrating how predictions respond to corruption. The loading state is truthful but unnecessarily disruptive.
- **Standard:** Visibility of system status and continuity; no WCAG violation asserted.
- **Recommendation:** Retain the last valid response during updates, clearly dimmed/labeled as previous results, and replace all six predictions and previews atomically when the latest request completes. Preserve existing stale-response rejection; never present old data as results for the new intensity.
- **Suggested command:** `$impeccable harden`.
- **Artifacts:** `artifacts/impeccable-audit/loading-state.json`, `loading.png`.

### P3 — Framework legend has a label without an appropriate role

- **Location:** `src/App.tsx:305–307`.
- **Category:** Accessibility.
- **Evidence:** axe reported `aria-prohibited-attr` for `.framework-legend` as an incomplete/manual-review finding: `aria-label` is not well supported on a roleless `div`. The visible PyTorch/TensorFlow text still exists.
- **Impact:** The intended group description may not be exposed consistently to assistive technology. This is not evidence that the visible framework names are inaccessible.
- **Standard:** ARIA role/name support; manual review warning, not a confirmed automated WCAG failure.
- **Recommendation:** Add `role="group"` if the group label is useful, or remove the unnecessary `aria-label`.
- **Suggested command:** `$impeccable harden`.

## Checks and positive findings

- Bundled Impeccable source detector: zero findings.
- axe checks in empty, successful-results, inference-error, and mobile-results states: zero definitive violations, 44–46 passing rules per state; ARIA grouping and contrast initially required manual review.
- Decorative card pseudo-elements confused automated background detection. A browser-only contrast rescan with only that non-overlapping decorative line suppressed returned zero contrast violations and zero incomplete nodes. This did not modify application files. Canvas hint colors were also reviewed against their white surface; the large placeholder numeral is decorative.
- Real MNIST sample input produced all six results; simulated prediction failure displayed a readable error, and retry recovered after the test route was removed.
- Synthesized native-slider touch movement changed the value from zero to0.25. Canvas primary stroke input worked; the multi-contact edge case is reported above.
- The paired table labels, probability units, clean baselines, shared input preview, and per-origin descriptions make the comparison concrete.
- Focus styling, native buttons/range input/details semantics, and deliberate reduced-motion handling are worth retaining.

## Patterns and recommended order

The remaining substantive issues concern **interaction continuity and ownership**, rather than a need for another visual redesign. Keep the approved paired-origin composition.

1. `$impeccable harden`: active-pointer ownership, continuity of updating results, and legend semantics.
2. `$impeccable adapt`: mobile feedback near the robustness controls.
3. `$impeccable polish`: final spacing/state check after those changes.

The user can request these together, individually, or in another order. Re-run `$impeccable audit` after fixes to compare results.

## Run notes and limits

- `impeccable context --target src/App.tsx` could not execute because the installed launcher lacked executable permission. Product/design context was read directly; PRODUCT.md and DESIGN.md are absent, and none were invented or generated.
- The detector was successfully run through the existing shell launcher with `sh .../scripts/impeccable detect --json src`. Its executable bit was not changed.
- This was the **audit** workflow, not the independent dual-assessment **critique** workflow. No subagents were used for this audit.
- axe was installed under `/tmp/skripsi-demo-a11y`; project dependency files were unchanged. Evidence is under ignored `artifacts/impeccable-audit/`.
- Browser checks used fresh Chromium pages, real local inference, and synthesized touch. No physical device, Safari/Firefox, or screen-reader session was tested. The temporary failing-request route and browser-only contrast style existed only in private test pages, which were closed.
- No application files were edited. No new server was needed; the user-requested existing server was left running.

## Remediation status

All four tracked findings were resolved in the subsequent combined harden/adapt/polish pass. See [the follow-up audit](2026-11-17-impeccable-followup.md) for the17/20 scoped reassessment, regression evidence and remaining validation limits. The initial findings and score above are preserved as the before-state.

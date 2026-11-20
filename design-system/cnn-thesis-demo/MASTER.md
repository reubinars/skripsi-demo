# CNN Lab design system

Curated from UI/UX Pro Max dashboard style, typography, and React guidance; follows the approved thesis demo spec. Generated newsletter and enterprise marketing layouts were rejected as unrelated.

- Product: local interactive research workspace; one page, one shared input, three comparable models.
- Direction: precise Swiss-inspired grid, quiet surfaces, readable numerical results, restrained accents.
- Background #F5F6F8; surface #FFFFFF; text #172033; secondary text #596579; border #DCE1E9.
- Primary #2849E8 with white text; amber #9A5608; success #147653. Validate final rendered contrast.
- Model identifiers: LeNet-5 blue, Custom CNN violet, ResNet-8 teal. Always include architecture text.
- Type: locally bundled Fira Sans 400/500/600/700 and Fira Code 400/500. Body 16px; metadata 12–14px; numbers tabular.
- Spacing: 4/8px rhythm; 24px panel padding; 16px rounded panels; no decorative gradients or marketing illustrations.
- Layout: canvas/control column + three model cards on desktop; stacked on mobile; no feature tabs or horizontal scrolling.
- Feedback: meaningful loading/empty/error states, stable result regions, fresh-response-only updates, restrained opacity transitions, prefers-reduced-motion support.
- Accessibility: visible focus, semantic controls, 44px minimum targets, labeled slider with units, keyboard-usable MNIST input alternative, non-color status labels.
- React: controlled form state, typed API, effect cleanup with abort and sequence guards; one atomic prediction response updates all three cards.

## Paired-origin update (2026-11-17)

Three architecture columns now each display both PyTorch-trained and TensorFlow-trained results. The origin selector is removed. Use blue #2849E8 for PyTorch and amber #9A5608 for TensorFlow series, alongside persistent text labels. Ten paired probability rows form an accessible HTML table; each origin retains its own baseline and demo CPU timing. Prediction requests and UI updates include all six results atomically. Narrower desktop layouts place the input controls above cards to retain numerical readability.

## Emil interaction and polish pass

The paired layout is retained with tighter vertical rhythm, aligned comparison tables, tabular numbers, quieter borders and restrained shadows. Buttons use 120ms pointer press feedback with `cubic-bezier(0.23, 1, 0.32, 1)`; hover styles are restricted to fine pointers. Keyboard actions and prediction updates remain immediate. Reduced motion removes press transforms and spinner rotation. The details chevron follows its open state without keyboard animation. Slider hit area is 44px; mobile previews use a centered grid with tensor metadata on its own row. Waiting/processing states remain neutral; green denotes actual agreement.

## Impeccable harden → adapt → polish

Canvas input owns one primary pointer and ends cleanly on release, cancel, lost capture or blur. Results for the same source remain visible during setting updates or failed retries, explicitly marked previous with the response's own corruption setting; bars/images are subdued without lowering text contrast. New source/clear removes old output immediately. A compact paired summary is embedded after the slider on widths ≤1200px, with a nearby inference retry action. It consumes the exact same response as the detailed cards. Framework legend uses group semantics. The decorative eyebrow was removed; numeric tracking stays within −0.03em. Text selection is themed from the palette.

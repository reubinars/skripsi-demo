# Paired Framework Results Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Native execution is already selected.

**Goal:** Show both training origins simultaneously in each of three architecture cards.
**Architecture:** One request produces six results from shared clean/corrupted tensors; React groups them by architecture.
**Tech Stack:** Existing React/TypeScript, FastAPI, ONNX Runtime.
**Spec:** `docs/superpowers/specs/2026-11-17-paired-frameworks-design.md`.

## Global Constraints

- Thesis files and exported bundle remain unchanged.
- No selector or feature tabs; three paired architecture columns.
- All six results use the same input and corruption realization and update atomically.
- Preserve verification gates, stale-response protection, truthful CPU timing and model metadata.
- Keep server stopped after QA.

## Review Focus

- Cache returns both origins rather than reusing one origin twice.
- Probability bars and baseline labels identify training origin accurately.
- Clear/slider changes cannot mix old and new paired outputs.
- All six entries have unique architecture/origin keys, including metadata.
- Paired results fit 375px without horizontal overflow.

### Task 1: All-six inference response

Files: `backend/service.py`, `backend/app.py`, `tests/test_api.py`.
- [x] Change endpoint tests to require all six unique architecture/origin combinations without an origin request field; record tensors for every call and assert shared bytes for clean and corrupted inputs. Run and observe failures.
- [x] Remove request origin. Implement `evaluate(raw, corruption, level)` using all six sessions; key clean cache by digest and return six flat records with per-origin metadata.
- [x] Run the full Python suite; require passes.

### Task 2: Paired React cards

Files: `src/types.ts`, `src/App.tsx`, `src/components/ModelCard.tsx`, `src/styles.css`, frontend tests.
- [x] Add a paired-card regression requiring both labeled origins and independent probabilities/baselines/timings, plus a no-selector check. Update stale-response test to use slider changes; run to observe failures.
- [x] Remove origin selection from request state/types. Group six records by architecture and render paired results, ten paired probability rows, both clean baselines and CPU timings; preserve one shared input preview.
- [x] Include all six entries in inline metadata and correct agreement/loading copy. Retain responsive, keyboard, contrast, and request protections.
- [x] Run React tests, type checking, lint, formatting, and build.

### Task 3: Integration and review

Files: `tests/browser/workspace.spec.ts`, `README.md`, design-system documentation and verification notes.
- [x] Update real browser tests for six simultaneous digits, no selector, all corruption types, canvas/sample input and five viewports.
- [x] Run browser checks against a temporary owned local server; inspect desktop/mobile screenshots and stop the server.
- [x] Perform one independent read-only review and address important findings with regression tests.
- [x] Run relevant final checks, update docs and bundle inventory verification, and hand off with server stopped.

# Emil Design Polish

Native execution continues under the user's explicit request to polish the existing approved interface. This is a bounded visual pass; retain the paired-origin layout, inference, inputs, scientific wording, and backend. The running server remains available.

- [x] Consolidate the stylesheet around current components; remove obsolete single-origin styles and cascading breakpoint overrides.
- [x] Refine hierarchy, spacing, card density, table alignment, surface borders, controls and model-input previews.
- [x] Add subtle pointer-only press/hover feedback using custom ease-out under 160ms; keep keyboard actions and repeated prediction updates immediate. Honor reduced motion.
- [x] Replace the inline-details arrow with an expanding chevron.
- [x] Verify build, frontend checks, real six-model interactions, keyboard/press/reduced-motion behavior, responsive layouts, and screenshot results.
- [x] Request one independent read-only review; fix material findings and refresh the running local preview.

No new behavioral tests are needed for reversible CSS/icon changes; use the existing behavioral suites plus browser checks of the polished interaction states. No model or thesis changes.

Validation: production build/typecheck, ESLint, Prettier, 9 React tests and7 real Chromium tests passed. Pointer press, keyboard activation, details chevron, reduced motion, and emulated touch checks passed. Long valid-width delta labels fit across12 viewport widths from320 to1440px. Independent review identified a narrow-card clipping risk; a1201px stress reproduction showed2px overflow, fixed with container-based baseline reflow. The server is running and its status endpoint reports ready.

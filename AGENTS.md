# Repository Guidelines

## Project Structure & Module Organization

This workspace currently has no application source, tests, assets, or dependency manifests. Establish the layout when adding the first implementation, and document it in `README.md`. Prefer `src/` for application code, `tests/` for automated tests, `assets/` for static resources, and `docs/` for supporting documentation when applicable. Keep modules focused on one responsibility.

The hidden `.agents/`, `.codex/`, `.aws/`, and `.git/` directories are environment metadata; do not use them for application files.

## Build, Test, and Development Commands

No build, test, or development commands are configured yet. When introducing a toolchain, add reproducible installation, local run, test, and build instructions to `README.md`. Define commands in the chosen toolchain’s standard configuration and commit the appropriate dependency lockfile. Verify commands from the repository root before documenting them; do not assume `npm test`, `pytest`, or other runners are available.

## Coding Style & Naming Conventions

Follow the conventions of the language and framework selected for the implementation. Configure a formatter and linter early, and document their invocation. Use consistent indentation, descriptive names, and small, focused modules. Avoid unrelated formatting changes in functional patches.

## Testing Guidelines

No testing framework or coverage threshold is established. Add tests alongside new behavior, including meaningful edge cases and regressions for fixes. Use descriptive test names that state the expected behavior, and follow the selected framework’s discovery conventions. Document required fixtures and configuration without including credentials.

## Commit & Pull Request Guidelines

Git history is unavailable in this workspace, so existing commit conventions cannot be inferred. Until conventions are established, use concise, imperative subjects such as `Add demo entry point`. Keep commits focused.

Pull requests should explain the change, its purpose, and validation performed. Link relevant issues and include screenshots for visible interface changes. Explicitly identify checks that could not be run.

## Security & Configuration

Keep credentials, private datasets, and local configuration out of version control. If configuration is needed, provide a sanitized example and document required variables.

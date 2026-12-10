# 0002. Run @ionic/react-router on react-router 7 through overrides

- Status: Accepted
- Date: 2026-12-09

## Context

`@ionic/react-router` 9 declares `react-router` 6, which has open advisories without a 6.x fix. Also `tar`, used only by the Capacitor CLI, needed a patched version.

## Decision

`package.json` `overrides` make `@ionic/react-router` use the pinned `react-router` and `react-router-dom` 7.18.7 (the top-level versions), and pin `tar` to 8.1.3. The app only uses `Route` and `Navigate`, which are compatible. Dependabot ignores semver-major updates of `react-router` and `typescript` (commit of 2026-12-09).

## Consequences

- This is a workaround: revisit when Ionic supports a patched react-router.
- A react-router major bump needs a deliberate decision, not a Dependabot merge.
- If more of the router API is used later, check it against what Ionic expects.

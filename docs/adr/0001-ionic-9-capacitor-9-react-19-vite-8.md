# 0001. Move to Ionic 9, Capacitor 9, React 19 and Vite 8

- Status: Accepted
- Date: 2026-12-09

## Context

The app is the 2023 Ionic Photo Gallery tutorial project on an older Ionic/Capacitor stack. The goal was a working build on current tooling without redesigning the demo.

## Decision

Update to Ionic 9, Capacitor 9, React 19, Vite 8 and TypeScript 6 (strict), and test with Vitest and Testing Library (the photo hook is tested with the Capacitor plugins mocked). The Cypress starter test and `@vitejs/plugin-legacy` were dropped: Cypress needs a browser binary, and Ionic 9 targets modern browsers. The generated `android/` and `ios/` projects are no longer tracked; they are build output of `npx cap add` and the tutorial-era project would not match Capacitor 9.

## Consequences

- Node >= 24 is required (the Capacitor 9 CLI needs it), which is higher than the other repos.
- Native builds are not covered by CI or tests; the README shows how to create the platform projects.
- `capacitor.config.ts` still has the starter's placeholder app id (`io.ionic.starter`); it must change before shipping.
- Behavior is checked by unit tests and the web build only; the camera on real devices was not exercised.

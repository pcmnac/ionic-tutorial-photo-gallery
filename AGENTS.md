# AGENTS.md

Ionic React Photo Gallery tutorial app (Ionic 9, Capacitor 9, React 19, Vite 8, TypeScript strict): takes photos with the Capacitor Camera and keeps them with Filesystem and Preferences. Runs as a PWA in the browser. Details in [README.md](./README.md).

## Layout

- `src/main.tsx`, `src/App.tsx` entry and tab shell (Ionic React Router).
- `src/pages/Tab2.tsx` + `src/hooks/usePhotoGallery.ts` the gallery and its logic; `Tab1`/`Tab3` are template placeholders.
- `capacitor.config.ts`, `vite.config.ts` (React, PWA plugin, Vitest config).
- `android/` and `ios/` are not tracked on purpose (create with `npx cap add`, see README).
- `.github/workflows/` CI (`ci.yml`) and CodeQL (`codeql.yml`); `.github/dependabot.yml`.
- `docs/adr/` decision records.

## Commands

- `npm ci` install.
- `npm run check` lint, format check, tests and build (`tsc` + `vite build`); this is what CI runs. Run it before every PR.
- `npm run lint`, `npm run format` (writes), `npm run typecheck`, `npm test` (Capacitor plugins mocked), `npm run build`, `npm run preview`.
- `npm run dev` Vite dev server on port 5173; stop it yourself when done.

## Conventions

- Every dependency is an exact version (no `^`, `~`, `*`). `.npmrc` has `save-exact`, `ignore-scripts=true`, `engine-strict`, `audit-level=high`, `min-release-age=3`.
- npm is the package manager (`packageManager` pins it). Node >= 24 (Capacitor 9 CLI).
- `package.json` `overrides` run `@ionic/react-router` on react-router 7 and pin `tar`; keep them until Ionic and the advisories allow removing them (README, ADR 0002).
- GitHub Actions are pinned by full commit SHA with a `# vX.Y.Z` comment.
- Dependabot PRs use the `⬆️` commit prefix.

## Do not

- Do not loosen pins, add `^`/`~`, or switch to pnpm or yarn.
- Do not remove the `overrides` or bump `react-router`/`typescript` majors without a decision (Dependabot ignores them on purpose).
- Do not enable dependency lifecycle scripts.
- Do not commit `android/`, `ios/`, `dist/`, secrets or `.env*`.
- Do not add native builds or deploy jobs to CI.

# ionic-tutorial-photo-gallery

The app built in the Ionic [Photo Gallery tutorial](https://ionicframework.com/docs/react/your-first-app) (Ionic React + Capacitor, TypeScript, Vite): a tab app whose "Photos" tab takes pictures with the device camera, saves them in the app's data directory and shows them in a grid. The other two tabs are the starter template's placeholders. It runs in the browser (PWA, using the PWA camera element and the web Filesystem/Preferences implementations) and, once a native platform is added, on Android and iOS.

How it works (`src/hooks/usePhotoGallery.ts`): `@capacitor/camera` captures the photo, `@capacitor/filesystem` stores it in `Directory.Data`, and `@capacitor/preferences` keeps the list of saved photos as JSON. On a device the photo is shown through `Capacitor.convertFileSrc`; on the web it is reloaded from the filesystem as a `data:` URL.

## Requirements

- Node.js 24 or newer (Capacitor 9's CLI requires it) and npm 11.
- For native builds only: the Android SDK / Xcode (not needed for anything in this README except the "Native platforms" section).

## Install

```bash
npm ci
```

## Usage

```bash
npm run dev       # Vite dev server on http://localhost:5173 (stop it yourself); camera access needs localhost or https
npm run build     # type-check and build the web bundle into dist/
npm run preview   # serve dist/ locally
```

## Native platforms

The generated `android/` and `ios/` projects are not tracked (they are build output of `npx cap add`, and the tutorial-era Capacitor 5 project would no longer match Capacitor 9). Create them when you need them:

```bash
npm run build
npx cap add android   # and/or: npx cap add ios
npx cap sync
npx cap open android  # needs Android Studio; iOS: npx cap open ios (Xcode)
```

`capacitor.config.ts` holds the app id (`io.ionic.starter`, the starter's placeholder: change it before shipping anything) and name. Camera/photo permissions are declared in the platform projects as described in the [Capacitor Camera docs](https://capacitorjs.com/docs/apis/camera).

## Scripts

| Script              | What it does                                                                         |
| ------------------- | ------------------------------------------------------------------------------------ |
| `npm run dev`       | Vite dev server.                                                                     |
| `npm run build`     | `tsc` type-check plus production build into `dist/`.                                 |
| `npm run typecheck` | `tsc --noEmit` (strict mode).                                                        |
| `npm test`          | Vitest + Testing Library (jsdom): the photo hook with Capacitor plugins mocked, app. |
| `npm run lint`      | ESLint 9 (typescript-eslint, React and hooks rules).                                 |
| `npm run format`    | Prettier, writing changes (`format:check` only checks).                              |
| `npm run check`     | Lint, format check, tests and build (what CI runs).                                  |

## Project layout

- `src/main.tsx`, `src/App.tsx`: entry (loads the PWA elements for the web camera) and the tab shell with Ionic React Router.
- `src/pages/Tab2.tsx` + `src/hooks/usePhotoGallery.ts`: the gallery and its logic; `Tab1`/`Tab3` are template placeholders.
- `capacitor.config.ts`, `vite.config.ts` (React, PWA plugin and Vitest config).
- Key choices: Ionic 9, React 19, Capacitor 9, Vite 8, TypeScript 6 (strict). The former Cypress starter test and `@vitejs/plugin-legacy` were dropped (Cypress needs a browser binary, and Ionic 9 targets modern browsers).
- React Router: `@ionic/react-router` 9 declares `react-router` 6, which currently has open advisories without a 6.x fix, so `package.json` `overrides` run it on react-router 7.18.7 (API-compatible for what the app uses: `Route`, `Navigate`). Revisit when Ionic supports a patched version.

## Supply-chain protections

- **No dependency install scripts.** `ignore-scripts=true` in `.npmrc`; nothing here needs one.
- **Exact versions, no ranges.** `save-exact=true`; every dependency entry is exact and `package-lock.json` is committed. CI installs with `npm ci`.
- **3-day quarantine.** `min-release-age=3` in `.npmrc`: npm refuses versions published less than 3 days ago.
- **Engines enforced.** `engine-strict=true` with `"engines": {"node": ">=24.0.0"}`; `packageManager` pins npm.
- **GitHub Actions pinned by SHA** (`uses: owner/repo@<sha> # vX.Y.Z`), `contents: read` permissions, CodeQL and dependency review on pull requests.
- **Dependabot** (`.github/dependabot.yml`) bumps everything weekly with a 3-day cooldown.
- `npm audit` runs in CI and fails on high or critical advisories (`audit-level=high`). `overrides` pins `tar` (used only by the Capacitor CLI) to a patched version.

## Documentation

[AGENTS.md](./AGENTS.md) (guide for coding agents), [docs/adr](./docs/adr/README.md) (decision records) and [CONTRIBUTING.md](./CONTRIBUTING.md).

## Security

See [SECURITY.md](./SECURITY.md).

## License

MIT, see [LICENSE](./LICENSE). The app is derived from the Ionic Photo Gallery tutorial (Ionic is MIT-licensed); the notice is kept in the license file.

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Create React App (react-scripts 5.0.1) project using React 19: a moving-house shopping list ("이사 구매리스트") with items grouped by place, shared between two people via Firebase (Google sign-in + Firestore, real-time) and deployed to GitHub Pages. Plain JavaScript (no TypeScript). Build, Babel, Webpack, Jest, and ESLint config are all hidden inside `react-scripts`; there are no separate config files.

## Commands

- `npm start` — dev server at http://localhost:3000 with hot reload; lint errors show in the console.
- `npm run build` — production build to `build/`.
- `npm test` — Jest in interactive watch mode. For a one-off non-interactive run: `CI=true npm test`.
- Single test file: `CI=true npm test -- src/App.test.js`
- Single test by name: `CI=true npm test -- -t "항목을 추가하고"`
- Linting: no standalone lint script; ESLint (`react-app`, `react-app/jest` presets, configured in `package.json` `eslintConfig`) runs through the dev server and build. Run directly with `npx eslint src`.
- Avoid `npm run eject` — it is one-way and dumps all config into the repo.

## Structure

- `public/index.html` is the HTML template; `src/index.js` mounts `<App />` into `#root` via `ReactDOM.createRoot` in `StrictMode`.
- `src/setupTests.js` loads `@testing-library/jest-dom` matchers globally for all tests; tests are `*.test.js` files colocated in `src/`.
- `src/App.js` is a gate: Firebase not configured → setup notice; signed out → Google login; signed in → `components/ShoppingList.js`, which owns list state (subscribed live from Firestore), filters and the item being edited, and passes callbacks to `ItemForm`, `ItemList`, `Summary`.
- Firebase layer: `src/firebaseConfig.js` (public web config; empty values = app shows setup notice), `src/firebase.js` (init, exports `auth`, `db`, `isConfigured`), `src/auth.js` (`useAuth`, `login`, `logout`), `src/store.js` (Firestore `items` collection, one doc per item, doc ID = `item.id`). Components never call Firestore directly; go through `store.js`.
- Access control lives only in Firestore security rules (allowlist of two Google emails). `firestore.rules` in the repo is a template with placeholder emails; the real rules are pasted into the Firebase console, so keep real emails out of this public repo.
- `src/items.js` holds default places/categories and `normalizeItem`, which every write, import and Firestore read goes through. If you change the item shape, keep `normalizeItem` able to read existing Firestore docs and exported JSON files. It also reads the old local-only list (`localStorage` key `moving-shopping-list:v1`) so users can upload it once.
- In-app browsers (KakaoTalk etc.) can't do Google sign-in: Google blocks webviews, and KakaoTalk opens the popup in Safari, which fails with "missing initial state". When signed out in one, `App.js` shows `components/InAppNotice.js` instead of the login button; it immediately redirects to the external browser (`kakaotalk://web/openExternal`, LINE `openExternalBrowser=1`, Android Chrome `intent://`) via `src/inAppBrowser.js`. Links are mostly shared via KakaoTalk, so keep this working.
- Tests mock `./firebase`, `./auth` and `./store` with an in-memory store (see `src/App.test.js`), so they never touch real Firebase.
- Deploy: `.github/workflows/deploy.yml` tests, builds and publishes to GitHub Pages on every push to `main`. `"homepage": "."` in `package.json` keeps asset paths relative for the Pages subpath.
- Components import their CSS directly (`import './App.css'`); static assets imported from `src/` are bundled, while files in `public/` are served as-is.

# LTU Student Portal — Vanilla JS + Firebase

This is the Light Tech University of Africa Student Portal, converted from the
original Vite/React-tooled project into **plain HTML, CSS, and JavaScript**
that runs directly in the browser as native ES modules — no build step, no
`npm install`, no bundler. It still talks to **Firebase** (Auth + Firestore)
for real accounts and data, loaded straight from Firebase's CDN.

## Project structure

```
ltu-student-portal/
├── index.html          → entry point, loads Tailwind (CDN) + src/main.js
├── server.js           → tiny static file server (Node's built-in http module)
├── package.json
├── firestore.rules      → Firestore security rules (deploy via Firebase Console/CLI)
└── src/
    ├── main.js          → the whole app: state, rendering, event handlers
    ├── data.js           → mock/seed data (courses, timetable, results, etc.)
    ├── firebase.js       → Firebase Auth + Firestore setup and helper functions
    ├── types.js          → shared constants
    └── index.css         → small base stylesheet
```

## Running it in VS Code

You need a local web server — opening `index.html` directly by double-clicking
it (`file://...`) won't work, because browsers block ES module imports
(`import ... from './x.js'`) under the `file://` protocol. Pick **one** of these:

**Option A — Node (recommended, no extensions needed)**

1. Open this folder in VS Code.
2. Open a terminal (`` Ctrl+` ``) and run:
   ```bash
   node server.js
   ```
3. Open `http://localhost:3000` in your browser.

**Option B — Live Server extension**

1. Install the "Live Server" extension in VS Code.
2. Right-click `index.html` → "Open with Live Server".

Both approaches serve the exact same files — pick whichever is easier for you.

## Firebase setup

`src/firebase.js` already contains a working Firebase config for the
`ltu-student-portal` project, and pulls in the Firebase SDK (v12.17.1)
directly from `https://www.gstatic.com/firebasejs/...` — no npm package
required.

To point this at **your own** Firebase project instead:

1. Go to the [Firebase Console](https://console.firebase.google.com) → your project → Project settings → General → "Your apps" → SDK setup and configuration.
2. Copy the `firebaseConfig` object.
3. Paste it into `src/firebase.js`, replacing the existing `firebaseConfig` values.
4. In the Firebase Console, enable **Authentication → Sign-in method → Email/Password**, and create a **Firestore Database** (production or test mode).
5. Deploy `firestore.rules` (Firestore → Rules tab, paste the contents in, or use the Firebase CLI: `firebase deploy --only firestore:rules`).

If Firebase is unreachable (offline, wrong config, etc.), the app still works —
it falls back to `localStorage` for login/registration, including a built-in
demo account (`claudius@lighttech.edu.ng`, or student ID `1007`).

## What changed from the original Vite project

- **Firebase imports**: switched from bare npm-style imports (`from "firebase/app"`) to
  direct CDN ES module imports, since there's no bundler to resolve those anymore.
- **Environment variables**: `import.meta.env.VITE_*` (Vite-only syntax) was replaced
  with the config values hardcoded directly in `src/firebase.js`.
- **Tailwind CSS**: switched from the `@tailwindcss/vite` build plugin to the
  [Tailwind CDN script](https://tailwindcss.com/docs/installation/play-cdn), which
  compiles utility classes in the browser — same visual result, zero build step.
- **Everything else** (`main.js`, `data.js`, `types.js`) was already plain
  JavaScript with no React/JSX in it, so it was carried over unchanged.
  ps this was an assignment at my intenship traning hub Sandlip Oasis

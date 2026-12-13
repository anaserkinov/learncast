# Apps

Place white-label app folders here (e.g. `learncast`). Each app should export an entry module that calls `createApp()`.

Pattern:

- `src/apps/<appName>/index.ts` — bootstraps the app by calling `createApp({...})`.
- `src/main.tsx` dynamically imports the selected app based on the `VITE_APP` env var.
- Each app folder can include a lightweight `package.json` with dev/build scripts so you can `cd` into the app folder and run `npm run dev`.

Example `package.json` script (provided in `learncast`):

```
npm run dev
```

This runs Vite from the project root using the root `vite.config.ts` and sets `VITE_APP` to the app folder name.

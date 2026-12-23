# WalkWithU

An interactive caregiver app prototype for the WalkWithU smart-insole project.

**[Open the live demo](https://theresatat.github.io/WalkWithU-app/)**

## Explore the prototype

- **Home:** an at-a-glance gait indicator and example alerts.
- **Condition:** selectable trend charts and caregiver information cards.
- **Report:** date-range selection, observation notes, CSV export and a printable report.
- **Profile:** example insole connection and reminder screens.
- **Demo settings:** seven fictional scenarios that update the displayed readings and charts.

The interface is in Traditional Chinese and adapts to phone and desktop screens. All readings and patient details are fictional demonstration data. This prototype does not connect to a physical insole or provide a clinical assessment. Use fictional information when trying the profile and report fields. Reminder screens demonstrate the interface; they do not schedule real notifications.

Drafts and demo settings stay available while switching tabs during the current visit and reset when the page reloads.

## Run locally

Requires Node.js 22. No API key or backend setup is needed.

```bash
npm install
npm run dev
```

To check the TypeScript source, run the tests and build the app:

```bash
npm run lint
npm test
npm run build
```

## Deployment

The `Build WalkWithU prototype` workflow runs type checks, tests and a production build on branch pushes and pull requests to `main`. It retains the production files and generated dependency lockfile as artifacts.

The `Publish WalkWithU demo` workflow runs the same checks before publishing to GitHub Pages when `main` changes. Its Vite build uses `/WalkWithU-app/` as the base path.

Built with React, TypeScript and Vite.

# WalkWithU

An interactive caregiver app prototype for the WalkWithU smart-insole project.

**[Open the live demo](https://theresatat.github.io/WalkWithU-app/)**

## Explore the prototype

- **Home:** an at-a-glance gait indicator and example alerts.
- **Condition:** selectable trend charts and caregiver information cards.
- **Report:** date-range selection, observation notes, CSV export and a printable report.
- **Profile:** example insole connection and reminder screens.
- **Demo settings:** seven fictional scenarios that update the displayed readings and charts.

The interface is in Traditional Chinese and adapts to phone and desktop screens. All readings and patient details are fictional demonstration data. This prototype does not connect to a physical insole or provide a clinical assessment.

## Run locally

Requires Node.js 22.

```bash
npm install
npm run dev
```

To build the app:

```bash
npm run build
```

## Deployment

The `Publish WalkWithU demo` GitHub Actions workflow builds and publishes the app to GitHub Pages when `main` changes. Its Vite build uses `/WalkWithU-app/` as the base path.

Built with React, TypeScript and Vite.

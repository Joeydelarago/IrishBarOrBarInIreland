# Irish Bar or Bar in Ireland

A static daily photo game inspired by Scrandle. Each day the site reads a dated content folder, presents that day's venue images, and asks the player to guess whether each one is a bar in Ireland or an Irish bar abroad.

The app is intentionally backend-free. Daily content is resolved from a UTC date-based folder under `src/images`, with a fallback to `17-05-2026`, and player progress is stored in the browser with local storage.

## Features

- One shared ten-round puzzle per UTC day
- Dated image folders with one subfolder per category
- Local progress restore on refresh
- Completed-state restore when revisiting the same day
- Post-guess venue/location reveal derived from the file name
- Static Vite build suitable for simple hosting

## Project Structure

```text
.
|-- public/
|   `-- images/
|       `-- 17-05-2026/
|           |-- bars-in-ireland/
|           `-- irish-bars-abroad/
|-- src/
|   |-- lib/
|   |   |-- contentData.js
|   |   |-- dailyGame.js
|   |   `-- storage.js
|   |-- main.js
|   `-- styles.css
|-- tests/
|   |-- dailyGame.test.js
|   |-- contentData.test.js
|   `-- e2e/
|       `-- game.spec.js
|-- index.html
|-- package.json
`-- playwright.config.js
```

## Requirements

- Node.js 18 or newer
- npm 9 or newer

## Install

```bash
npm install
npx playwright install
```

The second command downloads the browser binaries used by the end-to-end tests.

## Run Locally

Start the development server:

```bash
npm run dev
```

Vite will print a local URL, usually `http://127.0.0.1:5173/`.

To preview the production build locally:

```bash
npm run build
npm run preview
```

## Deploy to GitHub Pages

This repository is configured for GitHub Pages project hosting at:

`https://joeydelarago.github.io/IrishBarOrBarInIreland/`

Deployment is handled by the workflow in [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml).

To enable it in GitHub:

1. Open the repository Settings page.
2. Go to Pages.
3. Set the source to GitHub Actions.
4. Push to `main` or run the workflow manually.

The Vite build uses the repository base path automatically during `npm run build`, so local development still runs at `/` while the production build is emitted for `/IrishBarOrBarInIreland/`.

## Test Commands

Run unit tests:

```bash
npm run test:unit
```

Run Playwright end-to-end tests:

```bash
npm run test:e2e
```

Run everything manually if you want both checks:

```bash
npm run build
npm run test:unit
npm run test:e2e
```

## Content Workflow

The playable image pool is discovered directly from dated folders under [src/images](src/images) at build time.

Each dated folder should contain:

- a folder named `dd-mm-yyyy`
- a `bars-in-ireland` subfolder
- an `irish-bars-abroad` subfolder
- image files named as `{index}_{location}.png`, `{index}_{location}.jpg`, or `{index}_{location}.jpeg`

To add new content:

1. Add or update the dated folder under `src/images/`.
2. Put each image in the correct category subfolder.
3. Name each file with a numeric prefix and location text, for example `001_Kitties.jpg`.
4. Run `npm run build` to confirm the dated folder and file names still resolve correctly.

## Daily Game Rules

- The game rolls over at `00:00 UTC`
- The app looks for a folder matching the current UTC date in `dd-mm-yyyy` format
- If no folder exists for the current UTC date, it falls back to `17-05-2026`
- The location reveal is extracted from the file name after the numeric prefix
- The number of rounds comes from the images available in the selected dated folder
- The final score is shown after round ten
- Refreshing mid-run restores progress for the same UTC day
- Revisiting after completion restores that day's completed result instead of starting over

## OpenSpec

The feature was specified through the OpenSpec changes at [openspec/changes/add-daily-bar-guessing-game](openspec/changes/add-daily-bar-guessing-game) and [openspec/changes/add-sequential-daily-rotation](openspec/changes/add-sequential-daily-rotation).
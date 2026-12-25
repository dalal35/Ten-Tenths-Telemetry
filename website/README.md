# Website

The homepage is static HTML and CSS with a few small JavaScript modules. The interactive demo loads on demand in a dialog or at `demo/index.html`; it reuses the real React application with browser-only adapters. All telemetry, coach evidence and illustrated video in the demo are synthetic, and no native runtime or AI model is loaded.

## Build and verify

- `npm run build:website` typechecks the shared frontend and builds `dist-website`.
- `npm run test:website` exercises the production artifact beneath `/Ten-Tenths-Telemetry/`, including navigation, the hero animation, images, demo lifecycle, lap/channel selection, keyboard scrubbing, corner selection, analysis, coaching preview, video, responsive layouts and reduced motion.
- `npx vitest run website tests/website` tests the generated laps, the demo adapters, the download links and the figures under the hero.
- `node scripts/capture-website-previews.mjs` refreshes the app picture in the demo section (`workspace.webp`), the hero still (`hero.webp`, for visitors without JavaScript) and the link preview (`social.jpg`) from the built site. Run the build again afterward to include them.

Browser commands require local HTTP server and Chrome/Playwright access. There is no configured lint command; JavaScript syntax can be checked with `node --check website/main.js` and `node --check scripts/capture-website-previews.mjs`.

`.github/workflows/deploy-website.yml` builds and publishes `dist-website`. It runs only when started by hand (Actions > Deploy website to GitHub Pages > Run workflow), so merging to `main` never changes the live site.

The Mac link follows the latest GitHub release that has a DMG, falling back to the version in `index.html` and `main.js`. The Windows link is static, in `index.html`. For a new version, publish the release first, then update those links and the matching checks in `scripts/verify-website*.mjs` and `tests/website-download.test.ts`, then run the deploy.

The demo loads the same stylesheets as `src/main.tsx`; when that list changes, update `website/demo/main.tsx` too.

Vite uses relative asset paths; no server, routing fallback or API key is required. Release lookup is optional and retains the existing download URL when unavailable. The React/uPlot workspace loads on first demo launch and is retained across dialog closes.

## Design

The look is the "Night lap" direction in Apple's design language, using the Apple entry in [awesome-design-md](https://github.com/voltagent/awesome-design-md). The lap is the product, so the interface stays quiet around it: centred headlines in tight, semibold sentence case, a slim frosted bar, pill buttons beside plain links, round media controls, rounded cards without borders or shadows, and a light download section that ends the dark page.

Text uses San Francisco on Apple devices and Inter everywhere else. Saira is only for telemetry: lap times, readouts and canvas labels. Cyan (`--gain`) always means time gained and amber (`--loss`) time lost, so buttons and links are white, or near-black on light. Fonts are self-hosted; see `assets/fonts/README.md`.

The page draws its own pictures of the lap instead of pasting in app screenshots, so everything shares one style and one cursor:

- `lap.js` holds the numbers: lap 4 of the morning sample session against lap 2, section by section. Sections within 0.005 s are grey.
- `stage.js` runs one clock for every canvas. Each drawing has a still layer, drawn once per size, and a marker drawn each frame. The slider, the pause buttons and a mouse over the hero or the trace all move that one cursor. It stops when nothing is on screen, when the tab is hidden and while the demo is open, and never runs by itself with reduced motion.
- `hero.js` draws the wall. `instruments.js` draws the trace, the G-G plot, the turn times and the view from the seat.

The real app appears once, in the demo section, where it opens the demo. The capture script takes it on black, removing only the app's backdrop, so it sits on the page without a frame.

## Track and sample laps

`demo/track.ts` is the one source for the track, used by the hero and the demo. The outline is the Purdue Grand Prix kart track from OpenStreetMap (way 283069992, ODbL), so the page and the demo credit OpenStreetMap contributors. Keep that credit. Speeds and times come from a simple grip model, tuned to land near publicly listed lap times. Never replace them with values from a real recording.

The start line's exact position on the southwest straight is an estimate (`START_METERS`). After changing it, or anything else in `track.ts`:

1. Move the section edges in `SECTION_CUTS` if the corners moved. `tests/website-data.test.ts` checks that they sit on real corners.
2. Update the four figures under the hero in `index.html`. `tests/website-hero.test.ts` prints the right ones.
3. Refresh the screenshots.

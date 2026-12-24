<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/ttt-primary.svg" />
    <img src="public/brand/ttt-dark.svg" width="112" alt="Ten Tenths Telemetry logo" />
  </picture>
</p>

<h1 align="center">Ten Tenths Telemetry</h1>

<p align="center">
  A desktop app for finding lap time in AiM XRK recordings.<br />
  Compare laps, see where the time goes, and line it up with your onboard video. Your data stays on your computer.
</p>

<p align="center">
  <a href="https://github.com/dalal35/Ten-Tenths-Telemetry/releases/latest"><img src="https://img.shields.io/github/v/release/dalal35/Ten-Tenths-Telemetry?label=stable&amp;color=0e7490" alt="Latest stable release" /></a>
  <img src="https://img.shields.io/badge/macOS-13%2B%20Apple%20Silicon-30363d" alt="macOS 13 or later on Apple Silicon" />
  <img src="https://img.shields.io/badge/Windows-10%2F11%20x64%20beta-30363d" alt="Windows 10 or 11, x64, beta" />
</p>

<p align="center">
  <a href="#download">Download</a> ·
  <a href="#what-it-does">Features</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#build-from-source">Build from source</a> ·
  <a href="#documentation">Docs</a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/telemetry-dark.webp" />
  <img src="docs/readme/telemetry-light.webp" alt="Telemetry workspace comparing two laps: speed, RPM and throttle traces share a cursor with the track map, next to a list of time gained or lost in each section." />
</picture>

<sub>The interface on <code>main</code>, showing generated sample data. The current downloads have an earlier design.</sub>

## What it does

**Telemetry.** Overlay two laps by distance or time. Moving the cursor updates every trace, the track map and the running time delta together. Laps are aligned by GPS position, then split into corners and straights so you can see which ones cost you time. You can adjust the section boundaries yourself.

**Advanced.** Look at grip, shifts and engine behavior with G-G plots, shift analysis, RPM recovery, scatter plots and histograms. Build your own math channels with unit checking, and save a setup as a preset.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/advanced-dark.webp" />
  <img src="docs/readme/advanced-light.webp" alt="Advanced workspace showing a G-G traction plot for two laps, with channel settings on the left and per-lap statistics on the right." />
</picture>

**Video.** Attach an MP4 or MOV, or download your onboard from YouTube. Pause as you cross the start/finish line, press **Sync Here**, and the footage follows the telemetry cursor. Edited footage works too: each cut gets its own alignment.

**AI Driving Coach.** Reviews your fastest valid lap and suggests up to three things to try, with the measurements behind each one. The time estimates are calculated from your telemetry. An optional bundled language model, Gemma 3 1B, chooses and orders the explanations. It never writes the numbers, and it runs entirely on your computer.

**Session library.** Sort and group recordings, and combine several into one session without changing the originals. Lap selections, zoom, channels and video sync are saved for next time.

### What's in the download, and what's coming

`main` is ahead of the latest release. This table shows what you get today.

| Feature | v0.1.3 downloads | `main` |
| :--- | :---: | :---: |
| Lap comparison, track map and section analysis | ✓ | ✓ |
| Advanced analysis and math channels | ✓ | ✓ |
| Local video with manual sync | ✓ | ✓ |
| Session library and merging | ✓ | ✓ |
| AI Driving Coach | | ✓ |
| YouTube downloads | | ✓ |
| Automatic session names | | ✓ |
| In-app updates | | ✓ |
| Redesigned interface | | ✓ |

## Download

| Platform | Version | |
| :--- | :--- | :--- |
| macOS 13 or later, Apple Silicon | v0.1.3 | [Download DMG](https://github.com/dalal35/Ten-Tenths-Telemetry/releases/download/v0.1.3/Ten-Tenths-Telemetry_0.1.3_aarch64.dmg) |
| Windows 10 or 11, x64 | v0.1.3 beta 1 | [Download installer](https://github.com/dalal35/Ten-Tenths-Telemetry/releases/download/v0.1.3-windows-beta.1/Ten-Tenths-Telemetry_0.1.3_x64-setup.exe) |

Checksums and release notes are on the [releases page](https://github.com/dalal35/Ten-Tenths-Telemetry/releases). Intel Macs, 32-bit Windows and Windows on ARM aren't supported.

Neither build is signed with a paid developer certificate, so your system will warn you the first time you open it. Only continue if you downloaded it from this repository.

<details>
<summary><b>Installing on macOS</b></summary>

1. Open the DMG and drag **Ten Tenths Telemetry** into **Applications**.
2. Open the app. macOS will block it.
3. Go to **System Settings → Privacy & Security**, choose **Open Anyway**, and confirm.

Upgrading from Apex Telemetry, the app's old name? Quit it and move the old app to the Trash first. Your library carries over.

</details>

<details>
<summary><b>Installing on Windows</b></summary>

1. Run the installer. If SmartScreen appears, choose **More info → Run anyway**.
2. If WebView2 is missing, the installer downloads it, which needs an internet connection.
3. On Windows N editions, install Microsoft's [Media Feature Pack](https://support.microsoft.com/en-us/windows/experience/platform-variants/media-feature-pack-for-windows-10-11-n-february-2023) before you open the app.

The Windows version passes automated tests but hasn't been fully tested on a physical PC. See the [validation notes](docs/windows-validation.md).

</details>

v0.1.3 can't update itself, so you'll need to install the next version by hand.

## Getting started

1. Choose **Import telemetry**, press <kbd>⌘</kbd>/<kbd>Ctrl</kbd> + <kbd>O</kbd>, or drop `.xrk` files onto the window.
2. Pick a lap in the sidebar, then pick another as the reference.
3. Move along any trace to see the same moment on the track map. Select a section to zoom in on it.

Keep your original files where they are, because the app reads them in place. If you move one, use **Locate** to reconnect it. Removing a session from the library never deletes the recording.

## Your data

There's no account, and your recordings are never uploaded. These are the only times the app goes online:

- **YouTube:** in the current downloads, when you play a YouTube video. On `main`, when you download one.
- **Updates (on `main`):** when the app opens, it asks GitHub whether there's a new version.

Library and workspace settings are stored in:

- **macOS:** `~/Library/Application Support/com.dalal35.apextelemetry/`
- **Windows:** `%APPDATA%\com.dalal35.apextelemetry\`

## Known limits

- Only AiM `.xrk` files can be imported.
- Speed is always shown in mph.
- Video is synced by hand. Automatic sync is an experiment on the `feature/auto-video-sync` branch.
- Video formats depend on the codecs your system has.
- In v0.1.3 for macOS, YouTube videos fail with error 153. Use a local file instead.
- Without usable GPS, the time delta is labeled as estimated or left out.
- The coach's suggestions are ideas to test, not proof of what cost you time. It doesn't work on merged sessions yet.

## Build from source

You need Node 22, stable Rust, Python 3, CMake and a C/C++ compiler, plus:

- **macOS:** an Apple Silicon Mac with the Xcode Command Line Tools (`xcode-select --install`).
- **Windows:** Visual Studio C++ Build Tools with a Windows SDK, LLVM/libclang, WebView2 and MSYS2. Follow the [Windows setup guide](docs/codex/windows-setup.md), because the next step has to run in an MSYS2 shell.

```sh
npm ci
npm run prepare:youtube   # downloads yt-dlp and Deno, builds FFmpeg
npm run tauri dev
```

The coach still gives calculated suggestions without its language model. To include the model, which packaging requires, download it once (about 806 MB):

```sh
node scripts/prepare-coach-model.mjs --download
```

Then build an installer on the system it's for:

```sh
npm run build:mac       # .app and .dmg
npm run build:windows   # .exe installer
```

### Tests

```sh
npm test                # frontend
npm run test:release    # release and branding rules
cargo test --locked --manifest-path src-tauri/Cargo.toml --lib --test persistence --test video --test video_analysis --test feature_parity
```

Browser tests such as `npm run test:workflow` and `npm run test:video` need `npx playwright install chromium` first. Some other suites need private recordings that aren't in the repository. [AGENTS.md](AGENTS.md) lists them all and explains how the code is organized.

## How it works

```mermaid
flowchart LR
  xrk[XRK recording] --> rust[Rust: decode, align, calculate]
  rust --> ui[React and uPlot: charts and track map]
  rust --> coach[Coach: findings and time estimates]
  coach --> ui
  coach <-.-> gemma[Local Gemma model, optional]
  video[Onboard video] --> ui
```

The app is built with [Tauri 2](https://v2.tauri.app/). Rust reads recordings through [libxrk](https://github.com/m3rlin45/libxrk) and does all the calculations. React and TypeScript handle the interface. When data is missing or uncertain, the app says so instead of filling the gap.

## Documentation

- **Coach:** [how it runs offline](docs/offline-coach-runtime.md), [time estimates](docs/coach-time-estimates.md), [lap physics](docs/full-lap-physics.md)
- **Video:** [bundled YouTube tools](docs/youtube-toolchain.md)
- **Windows:** [setup](docs/codex/windows-setup.md), [development](docs/windows-development.md), [feature parity](docs/windows-feature-parity.md)
- **Releases:** [checklist](docs/release-preflight.md), [macOS validation](docs/macos-release-validation.md), [Windows validation](docs/windows-validation.md)
- **Design:** [brand assets](docs/branding/README.md)

Found a bug? [Open an issue](https://github.com/dalal35/Ten-Tenths-Telemetry/issues) with your operating system and app version. Issues are public, so don't attach a recording you want to keep private.

## Licenses

This project doesn't have a license of its own yet. The bundled components, including Gemma, yt-dlp, Deno and FFmpeg, keep their own terms, listed in the [third-party notices](THIRD_PARTY_NOTICES.md).

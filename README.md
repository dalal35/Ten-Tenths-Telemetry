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
  <a href="#your-data">Your data</a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/telemetry-dark.webp" />
  <img src="docs/readme/telemetry-light.webp" alt="Telemetry workspace comparing two laps: speed, RPM and throttle traces share a cursor with the track map, next to a list of time gained or lost in each section." />
</picture>

<sub>Shown with generated sample data.</sub>

## What it does

Ten Tenths reads the recordings your AiM logger makes and shows you where one lap gains or loses time against another.

**Telemetry.** Overlay two laps by distance or time. Moving the cursor updates every trace, the track map and the running time delta together. Laps are aligned by GPS position, then split into corners and straights so you can see which ones cost you time. You can adjust the section boundaries yourself.

**Advanced.** Look at grip, shifts and engine behavior with G-G plots, shift analysis, RPM recovery, scatter plots and histograms. Build your own math channels with unit checking, and save a setup as a preset.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/advanced-dark.webp" />
  <img src="docs/readme/advanced-light.webp" alt="Advanced workspace showing a G-G traction plot for two laps, with channel settings on the left and per-lap statistics on the right." />
</picture>

**Video.** Attach an MP4 or MOV, or download your onboard from YouTube. Pause as you cross the start/finish line, press **Sync Here**, and the footage follows the telemetry cursor. Edited footage works too: each cut gets its own alignment.

**AI Driving Coach.** Reviews your fastest valid lap and suggests up to three things to try, with the measurements behind each one. Every time estimate is calculated from your telemetry, and the coach runs entirely on your computer.

**Session library.** Sort and group recordings, and combine several into one session without changing the originals. Lap selections, zoom, channels and video sync are saved for next time.

## Download

| Platform | Version | |
| :--- | :--- | :--- |
| macOS 13 or later, Apple Silicon | v0.1.3 | [Download DMG](https://github.com/dalal35/Ten-Tenths-Telemetry/releases/download/v0.1.3/Ten-Tenths-Telemetry_0.1.3_aarch64.dmg) |
| Windows 10 or 11, x64 | v0.1.3 beta 1 | [Download installer](https://github.com/dalal35/Ten-Tenths-Telemetry/releases/download/v0.1.3-windows-beta.1/Ten-Tenths-Telemetry_0.1.3_x64-setup.exe) |

Checksums and release notes are on the [releases page](https://github.com/dalal35/Ten-Tenths-Telemetry/releases). The AI Driving Coach, YouTube downloads and the interface shown here arrive with the next release.

The first time you open the app, your system will ask you to confirm it:

<details>
<summary><b>Installing on macOS</b></summary>

1. Open the DMG and drag **Ten Tenths Telemetry** into **Applications**.
2. Open the app once, then go to **System Settings → Privacy & Security**, choose **Open Anyway**, and confirm.

</details>

<details>
<summary><b>Installing on Windows</b></summary>

1. On Windows N editions, install Microsoft's [Media Feature Pack](https://support.microsoft.com/en-us/windows/experience/platform-variants/media-feature-pack-for-windows-10-11-n-february-2023) first.
2. Run the installer while you're online, so it can add WebView2 if your PC needs it. If SmartScreen appears, choose **More info → Run anyway**.

</details>

## Getting started

1. Choose **Import telemetry**, press <kbd>⌘</kbd>/<kbd>Ctrl</kbd> + <kbd>O</kbd>, or drop `.xrk` files onto the window.
2. Pick a lap in the sidebar, then pick another as the reference.
3. Move along any trace to see the same moment on the track map. Select a section to zoom in on it.

Keep your original files where they are, because the app reads them in place. If you move one, use **Locate** to reconnect it. Removing a session from the library never deletes the recording.

## Your data

There's no account, and your recordings are never uploaded. The app only goes online for YouTube videos and to check for updates.

## Feedback

Found a bug or have an idea? [Open an issue](https://github.com/dalal35/Ten-Tenths-Telemetry/issues) with your operating system and app version. Issues are public, so don't attach a recording you want to keep private.

## License

Ten Tenths Telemetry is released under the [MIT License](LICENSE). Bundled components keep their own terms, listed in the [third-party notices](THIRD_PARTY_NOTICES.md).

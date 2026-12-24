# Source code for the bundled yt-dlp and Deno

Every Ten Tenths Telemetry release publishes the complete source for these tools
beside the installers, at no charge:

https://github.com/dalal35/Ten-Tenths-Telemetry/releases

Open the release with the same version as your copy of the app and download
`Ten-Tenths-Telemetry_<version>_third-party-sources.tar`. `SHA256SUMS` on the same
page covers it.

## What it contains

- **yt-dlp 2026.10.26** (the combined executable is GPL-3.0-or-later): yt-dlp's
  repository at the release tag with its build scripts, and the source of every
  component in the Windows and macOS executables: CPython and its libraries, mutagen,
  the other Python packages, PyInstaller, and curl-impersonate with its patched curl,
  BoringSSL and other libraries.
- **Deno 2.9.8**: Deno's source and every crate in its `Cargo.lock`. This includes the
  V8 crate with the glibc sine and cosine files (LGPL-2.1-or-later), and the MPL-2.0
  crates smartstring, cooked-waker, cssparser and dtoa-short.

FFmpeg's source is not in this file because it is already installed with the app, in
`sources/`.

`corresponding-sources.json` lists each archive with its origin, license and SHA-256.

## Rebuilding

- yt-dlp: unpack `yt-dlp-2026.10.26-git.tar.gz` and follow the `windows` or `macos` job in
  `.github/workflows/build.yml`. `bundle/requirements/` pins the Python packages.
- curl-impersonate: follow `docs/building.rst` in its archive. `CMakeLists.txt` pins its
  dependencies, which are the archives included here.
- Deno: unpack `deno-2.9.8-src.tar.gz` and run `cargo build --release --locked`. To change
  the glibc routines, edit `v8/third_party/glibc` in the V8 crate, point Cargo at your copy
  with a `[patch.crates-io]` entry, and set `V8_FROM_SOURCE=1`.
- FFmpeg: see `FFMPEG_SOURCE.md`.

You can replace the installed executables, which sit beside the app's own, with your
own builds.

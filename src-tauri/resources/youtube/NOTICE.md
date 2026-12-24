# Managed YouTube tools

Ten Tenths Telemetry invokes these separately distributed executables. They are
not linked into the application. The installed app uses its packaged copies and
does not install Python, media tools, plugins, or executable updates.

- **yt-dlp 2026.10.26**: the official standalone binary bundles Python, EJS and
  third-party modules. This combined executable is **GPL-3.0-or-later**, although
  yt-dlp's own source is Unlicense. The complete upstream aggregate license text
  is in `YT_DLP_THIRD_PARTY_LICENSES.txt`, with components it omits in
  `YT_DLP_ADDITIONAL_LICENSES.txt` and the GPL in `GPL-3.0.txt`. The pinned yt-dlp source
  tarball is in `sources/`.
- **Deno 2.9.8**: MIT, with separately licensed bundled components. Its license is
  `DENO_LICENSE.md`; the pinned upstream source archive is in `sources/`. Deno's V8
  engine contains sine and cosine routines from the GNU C Library, which are
  **LGPL-2.1-or-later**, Copyright (C) Free Software Foundation, Inc. That license and
  the notices of every other component are in `DENO_THIRD_PARTY_LICENSES.txt`.
- **FFmpeg and ffprobe 9.0.2**: LGPL-2.1-or-later, built from the exact source in
  `sources/ffmpeg-9.0.2.tar.xz`. See `FFMPEG_COPYING.LGPLv2.1` and
  `FFMPEG_SOURCE.md` for the source authentication and reproducible build recipe.

## Source code

Each release publishes the complete source of the bundled yt-dlp and Deno as
`Ten-Tenths-Telemetry_<version>_third-party-sources.tar`, beside the installers.
`SOURCES.md` has the link, the contents and rebuilding directions. Nothing in this
app's terms restricts modifying these tools, replacing them with your own builds, or
reverse engineering them to debug such changes.

Helpers must be updated through reviewed, pinned application releases; running
downloader or runtime self-updates inside an installed signed bundle is unsupported.

Upstream projects:
https://github.com/yt-dlp/yt-dlp/releases/tag/2026.10.26
https://github.com/denoland/deno/releases/tag/v2.9.8
https://ffmpeg.org/download.html

This file accompanies the actual license texts and pinned input manifest.

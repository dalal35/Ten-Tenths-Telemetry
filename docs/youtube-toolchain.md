# Managed YouTube toolchain

The desktop app bundles pinned tools for macOS Apple Silicon and Windows x64.
Only build hosts need Node, Python (archive extraction), native C tools and network
access. Users install no Python, yt-dlp, Deno, FFmpeg or FFprobe separately. Runtime
code resolves helpers beside the installed app executable; no PATH fallback is used.

## Build and checks

```sh
npm run prepare:youtube
npm run test:youtube-tools
npm run build:mac
```

macOS builds use Apple clang. Windows native CI installs MSYS2 UCRT64 GCC, Make,
diffutils and pkgconf, and invokes provisioning from the MSYS2 shell before Rust
compilation or packaging. Run the same `prepare:youtube` command from that shell
locally, then `npm run build:windows`. Installed helpers remain ordinary native
Windows executables, with static FFmpeg runtime linking; no MSYS2 runtime ships.

Provisioning verifies exact SHA-256 inputs, rejects unsafe archive entries, builds
the narrow FFmpeg source, atomically replaces helper files using fresh inodes, and
writes `src-tauri/binaries/toolchain-<target>.json`. The ordinary build hook only
verifies the prepared files and notices; it never downloads tools. Changing the
pinned manifest requires explicit reprovisioning. Binaries and corresponding-source
archives are ignored release inputs; no user videos are part of this toolchain.

FFmpeg supports local H.264/AAC stream-copy operations, not video re-encoding or
network access. Actual final MP4 presentation timestamps are authoritative.
The smoke check uses original CC0 fixtures already in this repository, merges
H.264/AAC, verifies exact decoded VFR timestamps `[2,2.1,2.4,2.9]`, decodes video,
rejects a corrupt MP4 and executes Deno. It exercises packaged helpers during
artifact staging as well as development helpers during provisioning.

## Pins and measured macOS sizes

Versions and all download hashes are in
`src-tauri/resources/youtube/manifest.json`. The authenticated FFmpeg source release
is 9.0.2, commit `946fcce07b6dcd0331c8cc609192aeff5e1924f8`, SHA-256
`8c3850283eb25fa026482078a04051e0be17347b09ef81a0849bec15a96e002e`.

| Executable | Local arm64 build bytes |
| --- | ---: |
| yt-dlp 2026.10.26 (official universal) | 37,466,304 |
| Deno 2.9.8 | 81,512,928 |
| FFmpeg 9.0.2 | 3,064,776 |
| FFprobe 9.0.2 | 2,904,472 |
| Total | 124,948,480 |

These are unsigned-input sizes before Tauri re-signing; installer compression and
the included source archives change the distribution size. Windows executable
sizes are recorded by native CI and are not inferred from macOS. FFmpeg links only
operating system libraries on macOS. Windows native CI must establish the same
absence of extra DLL dependencies.

## Signing and updates

`bundle.externalBin` places all four tools beside the executable. The macOS build
wrapper copies the intermediate Tauri app to a clean system temporary directory,
restores Deno's upstream JIT/runtime entitlements on that helper, then seals the app
again and checks that the main app's entitlements did not change. The yt-dlp helper
alone receives the library-validation exception needed to load its upstream-signed
embedded Python libraries after the outer executable is re-signed. Both signed
yt-dlp and Deno must execute before creating the DMG. Release staging inspects the final mounted DMG and
creates the app archive from it; the raw Tauri target app remains intermediate.
This avoids macOS File Provider injecting Finder metadata while signing in a
Documents workspace. The
main application is not granted Deno's permissions. Ad-hoc signing is the current
repository default; Developer ID signing and notarization require release
credentials. Notarize the final app/DMG **after** this signing pass, not an earlier
Tauri intermediate app. Do not publish a stale notarization ticket after re-signing.
Disk-image cleanup retries normal detach up to three times for transient resource
contention; it never forces unmounting. Persistent failures retain the mounted
image and temporary files for recovery instead of rebuilding or deleting them.

Update tools through reviewed manifest changes and tested application releases.
Do not run yt-dlp `-U` or Deno `upgrade` in an installed bundle. Upstream changes
can break extraction; diagnostics should include the recorded tool versions.

## Redistribution

The app runs these tools as separate programs, so their licenses do not reach the
app's own MIT-licensed code. Distributing them still carries obligations:

| Tool | Obligation | How it is met |
| --- | --- | --- |
| yt-dlp executable | GPL-3.0-or-later as a whole, because it includes mutagen (GPL-2.0-or-later) next to Apache-2.0 libraries | Complete source published beside the installers |
| Deno executable | V8 includes glibc's sine and cosine routines (LGPL-2.1-or-later); four crates are MPL-2.0 | Notices installed with the app; complete source published beside the installers |
| FFmpeg, FFprobe | LGPL-2.1-or-later | Source, license and build recipe installed with the app |

`corresponding-sources.json` pins the source of every component found in the shipped
yt-dlp executables. The Windows and macOS files were built with different library
versions, so both sets are listed. `scripts/assemble-third-party-sources.mjs` verifies
those archives plus every crate in Deno's `Cargo.lock`, and packs them into one tar of
about 600 MB. The publish job uploads it with the installers, and
`publish-release.mjs` stops if it is missing. Keep it available for as long as the
release's installers are.

`redistribution.json` is the final gate: `check-youtube-redistribution.mjs` refuses
publication until `releaseReady` is true, which is the owner's decision.

### When a pinned version changes

1. **Deno**: review `scripts/deno-notice-sources.json`, then run
   `node scripts/generate-deno-notices.mjs <extracted deno_src>` and review the diff.
2. **yt-dlp**: list the new executables' contents with PyInstaller's
   `pyi-archive_viewer`, compare library versions against the release tag's
   `bundle/requirements/`, CPython's `PCbuild/get_externals.bat` (Windows) and
   `Mac/BuildScript/build-installer.py` (macOS), and curl-impersonate's
   `CMakeLists.txt`. Then update `corresponding-sources.json` and both license files.
3. Update the versions in `NOTICE.md` and `SOURCES.md`, set `releaseReady` to false, and
   have the result reviewed before setting it back.

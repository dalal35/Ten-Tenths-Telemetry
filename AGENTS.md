# Ten Tenths Telemetry

Tauri desktop app for AiM XRK recordings. Run every command from the repository
root. For tests per kind of change, see `.agents/skills/ttt-development/SKILL.md`.

## Do not touch

- Never publish, tag, push or upload recordings without a request. A `v*` tag
  publishes a release; a push to `main` starts a release-workflow build.
- Keep `com.dalal35.apextelemetry`, package `apex-telemetry`, crate
  `apex_telemetry`, `library.json` and the `apex-*` localStorage keys. They look
  like leftovers from the old name, but installs, updates and saved data need them.
- Keep the empty asset-protocol `scope` and the CSP in `tauri.conf.json`. Videos
  are authorized one file at a time in Rust.
- Automatic video sync (motion, OpenCV) belongs on `feature/auto-video-sync`.
  `test:release` fails if it appears on `main`; manual sync stays.
- Do not commit XRKs, model weights, `src-tauri/binaries/` or `.tools/`, and do
  not bypass the hosted-runner guards in the Windows runtime/install scripts.

## Conventions

- Calculate in source units; convert to mph only for display. Leave gaps and
  invalid samples as they are: do not interpolate, zero-fill or hide them.
- Rust owns every coaching number. Keep measured results and modeled estimates
  separate, and never let model text add numbers, sensors or causes.
- Library entries only reference recordings. Removing one never deletes the XRK.
- Rust types sent to the UI need `#[serde(rename_all = "camelCase")]`. Changing a
  command also means updating `src/bridge.ts` and the fake IPC in
  `scripts/verify-*.mjs`; the compiler checks neither.
- Look up current library documentation with Context7; if it is unavailable, say
  so and use the official docs.

## Commands

Use Node 22, `npm ci` and Cargo `--locked`. There is no lint script.

```sh
npm ci
npm test
npm run build
npm run test:release
npx playwright install chromium   # once, before the browser suites
npm run test:<suite>              # branding, sidebar, workflow, canvas, video,
                                  # cascade, update-prompt or motion
```

- `cascade`, `update-prompt` and `motion` do not run in CI, so run them for
  workspace-switching, update or animation changes. Run `motion` alone: it samples
  frames and can fail under load.
- `test:release` also pins exact text in the workflows, theme tokens, icons and
  Windows installer. Run it after editing any of them.
- A version bump must match in `package.json`, `package-lock.json` (twice),
  `Cargo.toml` and `tauri.conf.json`: `node scripts/verify-release-version.mjs`.

Rust needs CMake, libclang and the media helpers first; without the helpers even
`cargo check` fails:

```sh
npm run prepare:youtube           # macOS, or Windows from an MSYS2 UCRT64 shell
cargo check --locked --manifest-path src-tauri/Cargo.toml
cargo test --locked --manifest-path src-tauri/Cargo.toml --lib --test persistence --test video --test video_analysis --test feature_parity
npm run tauri dev
```

- Do not run bare `cargo test`: other suites need private XRKs in `data/`. So do
  `test:native:recordings`, `test:plots`, `test:advanced`, `test:library:premium`,
  `test:coach:premium` and `test:video:premium`. A missing recording is not a
  regression.
- `test:native:recordings` expects exactly 15 `private_recording_` tests. Update
  the count in `scripts/verify-private-recordings.mjs` when adding one.
- On Linux, `video_analysis` has no tests and `verify-native-video-tests.mjs`
  fails. Only macOS and Windows prove video decoding.
- Installers build only on their own OS: `npm run build:mac` (Apple Silicon) or
  `npm run build:windows`, after `node scripts/prepare-coach-model.mjs --download`
  (~806 MB). Windows setup: sections 1 and 2 of `docs/codex/windows-setup.md`.

## Agent files

Any `codegraph install` run, `--refresh` included, recreates `.claude/CLAUDE.md`,
which makes Claude Code ignore this file. Delete it again; its text is below.

<!-- CODEGRAPH_START -->
## CodeGraph

In repositories indexed by CodeGraph (a `.codegraph/` directory exists at the repo root), reach for it BEFORE grep/find or reading files when you need to understand or locate code:

- **MCP tool** (when available): `codegraph_explore` answers most code questions in one call — the relevant symbols' verbatim source plus the call paths between them, including dynamic-dispatch hops grep can't follow. Name a file or symbol in the query to read its current line-numbered source. If it's listed but deferred, load it by name via tool search.
- **Shell** (always works): `codegraph explore "<symbol names or question>"` prints the same output.

If there is no `.codegraph/` directory, skip CodeGraph entirely — indexing is the user's decision.
<!-- CODEGRAPH_END -->

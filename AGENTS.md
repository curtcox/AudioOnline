# Audio Online

This is a buildless, static GitHub Pages application. It turns code into audio: Python scenes now;
notations, voices and effects follow the plan in [docs/step1-report.md](docs/step1-report.md)
(decisions D1–D7 signed off in §10). Use native ES modules for shared UI and document adapters. App-owned classic worker files retain browser globals and CommonJS exports. Do not add a production bundler or server. Serve the repository root over HTTP,
never `file://`.

## Important contracts

- Public URL and HashBin redirect: `https://audio.hashbin.page/` (case matters). The recovery copy is
  `https://curtcox.github.io/AudioOnline/`. The registered public client ID is `app_da72a010-439f-4772-b664-791ed9333c29`; keep it in index.html.
- User code never runs on the editor origin. `src/audio-sandbox.js` starts `src/audio-worker.js` with
  the pinned SDK's `createSandbox()`: a classic worker in an opaque-origin iframe
  (`sandbox="allow-scripts"`, never `allow-same-origin`). The worker removes storage APIs, nested
  workers and `importScripts` (`harden()`, as in PythonOnline) after Pyodide loads and before user code.
  Results cross back as bounded messages; `AudioClient.validate` checks them before the editor uses them.
- **Rendering is deterministic across engines.** Python only *describes* a timeline
  (`src/py/audio.py`, format `audio-timeline` v1); `src/audio-renderer.js` realizes it in the worker
  using only basic float operations and `src/dmath.js` — never `Math.sin/exp/log/pow/tanh`, Web Audio
  or wall-clock time. Time is sample indices (`Math.round(seconds × rate)` in the renderer only);
  randomness is seeded (mulberry32; unseeded noise derives from the Scene seed and evaluation order).
  The same source and settings give **identical bytes in Chromium, Firefox and WebKit**. Any change
  to the renderer, `dmath.js`, `audio.py` or an example must be deliberate: run
  `node scripts/golden.mjs` and commit `tests/golden.json`; browser tests compare every engine to it.
- Notation engines (`vendor/abcjs`, `vendor/zzfx`, `vendor/jsfxr`) stay byte-identical to their npm
  releases (`tests/notation.test.js`). `src/notation.js` loads them as modules with a prelude: a
  deterministic, seedable `Math` and, for ZzFX, an `AudioContext` stub and four pinned `**` → `Math.pow`
  rewrites (engines evaluate `**` differently). abcjs is only a parser; notes play on the original
  instruments in `src/instruments.js`. Python measures notation clips synchronously through the
  `_audio_js` bridge so `self.time` matches the render. Notation documents must not load Pyodide.
- The bundled voice is SVOX Pico (`src/voice.js`, `vendor/svoxpico/`, files pinned in
  `tests/voice.test.js`). Pico keeps state in C globals that `pico_resetEngine` misses, so the whole WASM
  heap is restored to its just-loaded snapshot before every utterance; without that, an utterance depends
  on what was said before it. The module gets a module-scope `importScripts` stub because the sandbox
  removes the real one before voices load. Voices named literally in the source load before Python
  runs; a voice chosen at run time makes the bridge fail with `VOICE_NOT_LOADED:…`, and the worker loads
  it and runs the scene again.
- Effects live in `src/effects.js` under the same determinism rules; tails are whole frames per effect
  (`Renderer.tailFrames`). Write smoothing as `g + (1 − c)(target − g)` so idle processors stay exactly
  transparent. Tracks are processed in ducking order (cycles are errors); a duck keys on the other track
  after its effects and gain but before its pan. The renderer keeps per-track stems (pre-master) for
  mute/solo and stem export; `AudioRenderer.mix` applies the master.
- The worker keeps the last render's stems for `mix` (mute/solo) and `stems` requests; the editor
  never receives stems unless it asks. Scene-muted tracks stay out of every mix. The spectrogram and
  waveform are display-only and may use platform math.
- Compressed export (`src/encode.js`) runs on the editor origin: WebCodecs is missing in Chromium's
  sandbox worker. The WebM and M4A muxers are original; AudioData timestamps come from sample
  indices. WebKit's AAC "description" is a whole ES descriptor; `decoderConfig()` extracts the
  AudioSpecificConfig. Lossy files are engine-specific by nature; tests decode them and compare length
  and level only.
- Web Audio, WebCodecs and other engine-specific code run only on the editor origin, for playback and
  export of bytes that were already rendered. Playback starts from a user gesture (iOS).
- Scene errors map to the user's real lines: user code is compiled as `scene.py` with nothing
  prepended; renderer errors fall back to the placement's line. Errors keep the last good render.
- Pyodide is pinned to **314.0.7** (same as PythonOnline): `AudioCore.PYODIDE_URL`,
  `scripts/remote-hashes.json` and the `pyodide` devDependency must agree (`tests/offline.test.js`).
  numpy loads by name so Pyodide checks it against the lockfile. Runtime bytes reach the sandbox through
  the SDK proxy, i.e. the editor's verified offline cache.
- Documents are `{ format: 'hashbin-audio', version: 1, src, type, settings, files }` within 5 MiB, and
  plain source also loads. `files` are base64 WAV (D5) with Gnuplot's name rules and limits
  (`src/audio-files.js`). Source, files and settings must survive every save/share/restore path.
- `Sample("x.wav")` and `Sample(cid=…)` decode with our own `Wav.decode` in the sandbox
  (`src/samples.js`), never `decodeAudioData`. Inline CIDs (≤ 64 bytes) decode there directly; larger
  CIDs make the bridge fail with `SAMPLE_NOT_LOADED:<cid>`, the editor fetches 256t.us and verifies
  SHA-512 (`HashBinStore.sample`; Chromium's sandbox has no `crypto.subtle`), sends only the verified
  bytes back, and the worker runs the scene again. `AudioPython.run` drops the cached `_audio_js`
  module each run so the current engines answer.
- Saves use the pinned SDK's `publish()` from the click; this origin never holds HashBin credentials.
  Keep scripts out of HTML: the Content-Security-Policy allows only the pinned SDK sandbox bootstrap
  hash as inline script. Vendored SDK files stay byte-identical to the release (`tests/hashbin.test.js`
  checks their SRI hashes).
- The service worker serves only hash-verified bytes (Fragment Kit's shared verified service worker); installation
  is atomic. Run `node scripts/update-offline.mjs` after any shipped-file change. Neural voices (later)
  are never part of "Available offline" and use their own on-demand verified cache.
- A source/example/CID URL loads independently of browser drafts; retain saved work for explicit
  recovery. Guard asynchronous loads and renders against newer edits.
  Storage failure must not prevent editing.
- `src/domain-migration.js` is generated by hashbin.org's `scripts/install-owned-app-notices.mjs`;
  do not hand-edit it. hashbin.org's registry has an `audio` entry (placeholder app ID, staged, not
  deployed). Install the legacy notice here only after `audio.hashbin.page` is live; earlier, it would
  send GitHub Pages visitors to an address that does not exist.
- The gallery (`gallery.html`, `src/gallery.js`) plays pre-rendered media only. After changing an
  example or anything the renderer uses, run `node scripts/render-gallery.mjs` (Playwright Chromium
  with AAC: macOS or Windows) and commit `gallery/previews/`; `npm run check` fails when they are
  stale. Covers are part of "Available offline"; AAC previews stream on demand and, being lossy, are
  never compared byte for byte. Examples marked `neural` skip the golden tests and get a cover rendered
  with the bundled voice and no preview.
- Keep the QR encoder's MIT notice and all vendored notices.

## Validation and generated files

Use `npm ci`, `npm test`, `npm run check` and `node scripts/golden.mjs --check`. Browser tests need a
local HTTP server: `node tests/browser/all.cjs http://127.0.0.1:8000/ chromium` (also `firefox`,
`webkit`). On macOS 27, Playwright's Firefox does not launch; set
`FIREFOX_PATH=/Applications/Firefox.app/Contents/MacOS/firefox` to drive desktop Firefox over
WebDriver BiDi. CI covers all three engines on Linux. Test the actual Pyodide and renderer, never a mock
engine. Do not label an unrun browser as passing.

The user's current workflow is direct commits on `main` with frequent pushes. Deployment is
independent of tests. Remote deployments, DNS and HashBin registrations are Curt's; stage them only.

## URL identity and draft recovery

Explicit program, source, example and CID URLs always load their document, independent of browser drafts. Never gate URL loading on a replacement confirmation. The bare homepage opens the default document. Preserve local drafts separately with LocalDrafts and offer Resume saved work. Opening or running a URL must not overwrite saved work; edits retain the previous draft for recovery. Keep stale-load guards and execution isolation.

## Work tracking

Work is tracked in [TASKS.md](TASKS.md), a
[Tasklines](https://github.com/curtcox/todo/blob/v0.2.0/docs/formats/tasklines.md) list:
the record of what is done, in progress and left.
todospace.org holds its unfinished tasks too, in the queue `audioonline` of the
owner's organization, and gives them out; a sync copies changes each way.
Plans in `todo/` hold the design; their tasks link to them.
Run the command line as `npx --yes github:curtcox/todo#v0.2.0` (below as `tl`).
Use it instead of editing the list by hand when it can make the change: its edits are read back and refused if anything else would change.

The owner's machine has todospace's command line signed in as `../todospace-instance/ts` (below as
`ts`; `ts help OPERATION` shows its flags).

1. See that nobody here holds a task: `ts leases`. Sessions on one machine share a sign-in, and it
   holds one task at a time. Then take one, offering only what an agent can do:
   `ts ask --queues audioonline --input '{"status":{"capabilities":["js","tests","docs"]}}'`.
   `tl show REF` explains a task, and `tl next --who claude` (a hook prints it) lists what there is.
   Don't claim it with `tl start`: the sync marks it in progress.
2. Send `ts heartbeat` at least every 20 minutes while you work. Give back what has to wait, or
   needs the owner, with `ts release --reason "…"`, and don't ask again in that session: it may be
   given to you again.
3. Add a note for the next session only when there is something it needs:
   `tl note REF "…"`, one line.
4. Finish with evidence: commit the work, naming the task's `^id` in the message, then
   `ts report_done` with that commit and a short note. The note goes into TASKS.md, which is public.
5. Sync before you push: `ts sync "$PWD/TASKS.md" --queue audioonline`. Look at the diff, and commit TASKS.md with
   `TASKS.md.sync.json`. It exits with 1 while it lists tasks it can't send; that is no failure.
   When both sides changed something, ask the owner rather than choose with `--prefer`.
6. New work found along the way: `tl add "Title" [fields]`, with `after:` or `needs:` if it
   waits on something; the sync sends it. Don't start it unless asked.

Without that sign-in, when todospace.org can't be reached, or for a task the sync lists as not
reported, work from the list alone: `tl start REF --who claude`, committed on its own, then
`tl done REF --note "…"` in the commit with the work, or `tl release REF --who claude --note "…"`.
Say that it is still to be synced.

- When the owner answers a decision task in a session, tick it and quote the answer. "Not now"
  is an answer too: `tl defer REF --until DATE`, or `--after NAME` for what it waits for.
- `[/]` means someone is working on it now. When work stops, release it and say what is left.
- Put notes in single quotes, or the shell replaces `$` and backquotes.
- Never finish a task assigned to someone else, or tagged `#external`, in either place; add a note
  instead. Tasks needing secrets, dashboards, payment or legal decisions are
  `who:curt`: prepare what can be prepared in code, then say what is left.
- Never use `--force` to get past a refusal without saying why in a note.
- Steps within one session stay in the session's own todo list, not here.
- Never put secrets in the list. Name what is needed: `needs:"npm token"`.
- CI runs `tl check --strict`, so the list must stay free of warnings.

## Ecosystem principles

This repository is part of the 256t ecosystem and follows
[PRINCIPLES.md](https://github.com/curtcox/Tools-for-pages-with-state-in-URL-fragments/blob/main/PRINCIPLES.md).
Where these instructions and the principles disagree, the principles win unless a deviation below
says otherwise. Do not add an undeclared deviation: if a task needs one, ask the owner, and record
it here once approved (PRINCIPLES.md §13).

### Deviations

From the first audit against the default branch on 2026-12-09. Each entry is backed by evidence in
this repository; rules not yet checked are listed separately. Remove an entry when it is fixed.

- **§3.2.1** The CSP in `index.html` (and `gallery.html`) hard-codes `https://ai.hashbin.page` and the
  content hosts, so a fork that configures other hosts in `fragment-kit.config.json` must edit HTML.
  Plan: generate the CSP from the config.
  `HashBinStore.sample` also fetches `'https://256t.us/'+cid` directly (`src/fragment-config.mjs`). Task: `^csp-config`.

Not yet audited: §5.3, §5.5, §6.2, §6.3, §7.1, §10.1 (disclosure of neural-voice downloads), §11. Task: `^audit-rest`.

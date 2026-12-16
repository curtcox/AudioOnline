# Audio Online: work

The work list for this repository, in [Tasklines](https://github.com/curtcox/todo/blob/v0.1.0/docs/formats/tasklines.md):
the only record of what is done and what is left. [docs/step1-report.md](docs/step1-report.md) holds
the engine and dependency report, decisions D1–D7 and the build notes;
[docs/neural-voices-notes.md](docs/neural-voices-notes.md) the voice notes. Agents: see "Work
tracking" in [AGENTS.md](AGENTS.md).

Published at https://audio.hashbin.page/, with the recovery copy at https://curtcox.github.io/AudioOnline/.
This list started on 2026-12-12; its first tasks come from the report's steps and the declared deviations.

- @curt Owner can:decide,review,release,secrets,ops,legal
- @claude Coding agent can:js,css,html,python,tests,docs

## Steps

From docs/step1-report.md §9 and the build notes in §11–§12.

- [x] Step 1: engine and dependency report, with decisions D1–D7 signed off ^report done:2026-10-30
- [x] Step 2: skeleton, deterministic renderer, WAV export, three-engine CI ^skeleton done:2026-10-30
- [x] Step 3: notations (ABC, ZzFX, sfxr, pattern), Pico, effects, tracks, stems, neural voices on demand ^notations done:2026-10-30
- [x] Step 4: gallery and covers ^gallery done:2026-10-30
- [x] Step 5: hashbin.org registry entry, staging and the canonical origin ^hashbin done:2026-11-05
- [x] Decide whether to add any engine the report deferred: music21 or Csound on demand, FLAC as a lossless fallback ^deferred-engines needs:decide who:curt done:2026-12-16
  docs/step1-report.md §3.
  Owner 2026-12-16 (asked in session): add FLAC only; skip music21 and Csound. Work: ^flac-export
- [ ] Export FLAC as a lossless format, loaded only when used ^flac-export needs:js

## Ecosystem principles

One task per declared deviation's plan (AGENTS.md, "Deviations"). When a task is done, remove
its deviation from AGENTS.md in the same commit.

- [ ] Generate the CSP in `index.html` and `gallery.html` from `fragment-kit.config.json`, and fetch samples through the configured content base ^csp-config
  §3.2.1. It hard-codes `https://ai.hashbin.page` and the content hosts; `HashBinStore.sample` fetches `https://256t.us/` directly.
- [ ] Audit §5.3, §5.5, §6.2, §6.3, §7.1, §10.1 (disclosure of neural-voice downloads) and §11 ^audit-rest

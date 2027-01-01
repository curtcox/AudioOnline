# Audio Online: work

The work list for this repository, in [Tasklines](https://github.com/curtcox/todo/blob/v0.2.0/docs/formats/tasklines.md):
the only record of what is done and what is left. [docs/step1-report.md](docs/step1-report.md) holds
the engine and dependency report, decisions D1–D7 and the build notes;
[docs/neural-voices-notes.md](docs/neural-voices-notes.md) the voice notes. Agents: see "Work
tracking" in [AGENTS.md](AGENTS.md).

Published at https://audio.hashbin.page/, with the recovery copy at https://curtcox.github.io/AudioOnline/.
This list started on 2026-12-12; its first tasks come from the report's steps and the declared deviations.

- @curt Owner can:decide,review,release,secrets,ops,legal
- @claude Coding agent can:js,css,html,python,tests,docs
- @fragmentkit Fragment Kit, in ../Tools-for-pages-with-state-in-URL-fragments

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

- [x] Generate the CSP in `index.html` and `gallery.html` from `fragment-kit.config.json`, and fetch samples through the configured content base ^csp-config done:2027-01-01
  §3.2.1. It hard-codes `https://ai.hashbin.page` and the content hosts; `HashBinStore.sample` fetches `https://256t.us/` directly.
  Done: Done 2026-12-31: scripts/csp.mjs writes both policies from scripts/csp.json and the hosts in fragment-kit.config.json; npm run check refuses a stale page. HashBinStore.sample uses the configured content base.
- [ ] Audit §5.3, §5.5, §6.2, §6.3, §7.1, §10.1 (disclosure of neural-voice downloads) and §11 ^audit-rest

## Diagnostics

- [x] Fragment Kit releases "Report a problem" (its ^diag-kit) ^diag-ready who:fragmentkit #external done:2026-12-27
  Fragment Kit v0.12.0 is released (2026-12-23) with it
  Finished in Tools-for-pages-with-state-in-URL-fragments as ^diag-kit on 2026-12-23 (tasklines audit --fix)
- [x] "Report a problem": send a diagnostic log through SubEtha ^diagnostics needs:tests who:claude after:diag-ready done:2026-12-23
  Owner decisions 2026-12-22. An app sends a log only when the person agrees: they press "Report a problem", or accept the offer made after an error. They see exactly what will be sent first. Tokens, keys and message contents are always removed. Reports are encrypted on the sender's device; only the topic's owner, and agents the owner gives a read-only key, can read them. Everyone can report, signed in or not. An unpaid user can send 5 reports an hour and 20 a day from one device; a report sent in parts counts once.
  Take it from the pinned Fragment Kit release, set this app's topic in its configuration (none in a fork until its owner sets one), and record this app's own steps and errors. Leave out recorded audio and text to be spoken. Test that reporting works signed out, that planted secrets are removed, and that nothing is sent without agreement. Disclose it where the app says what it sends.
  Claimed with --force: ^diag-ready is external and stays open here, but Fragment Kit v0.12.0 is released
  Fragment Kit v0.12.0: button, offer after errors, steps (opened, rendered, exported, that a scene had an error), docs/problem-reports.md. The kit's contract tests and tests/browser/problem-reports.cjs run signed out against a fake relay: planted source, spoken text, an audio file's name, key and address are absent, nothing is sent before Send, no button without a topic. All suites pass in Chromium and phone size here; a push runs no browser tests in this repository. Off until the owner makes a topic (subetha reports init @you/audio-reports) and sets feedback.problemReports in fragment-kit.config.json.
  Now on Fragment Kit v0.12.1: an error's message is left out of a report when the open document cannot be read.

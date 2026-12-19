---
title: Fretwork
subtitle: An offline desktop songbook for guitarists, with chord sheets, setlists, a tuner and a metronome.
type: personal
role: Solo developer
period: { start: 2026-12-17 }
status: in-development
stack: [Tauri, Vue, TypeScript, Rust, SQLite, Tailwind CSS]
cover: ./cover.png
coverAlt: Fretwork's song reader showing a chord sheet with a sticky column of chord diagrams and strumming patterns
gallery:
  - { src: ./shot-1.png, alt: Home screen with a Continue playing card and a grid of song covers, caption: Home }
  - { src: ./shot-2.png, alt: ChordPro editor beside a live preview of the song, caption: Editor }
  - { src: ./shot-3.png, alt: Strumming pattern editor with down and up strokes over beat counts, caption: Strumming }
  - { src: ./shot-4.png, alt: Tuner with a cents needle and the strings of the chosen tuning, caption: Tuner }
draft: false
---

## Overview
I wanted my guitar chord sheets in one place, without accounts, ads or a connection. Fretwork is a Windows desktop app in the spirit of Ultimate Guitar's free tier. It keeps a local songbook of chord sheets and tabs, with full-text search, favourites and setlists. While you play, it gives you transpose, autoscroll, chord diagrams, a tuner, a metronome and strumming patterns. Everything lives in a local SQLite file that can be backed up to a single file.

## Highlights
- Pasting a song copied from Ultimate Guitar converts the chords-over-lyrics text to ChordPro. Tab blocks are swapped out before parsing so the chord parser can't mangle them. Artist, key, capo and tuning fill the song's fields.
- Search uses an SQLite FTS5 index built from the lyrics with chords removed, so `s[G]till` is found by searching "still".
- Rust owns the database. Migrations are append-only, and the app refuses to open a library written by a newer build. A restore checks the whole backup file first and saves the current library before replacing it in one transaction.
- The metronome and strumming playback schedule sounds ahead on the Web Audio clock. They book further ahead while the window is hidden, because hidden windows only get timer callbacks about once a second. Strums are synthesised with a Karplus-Strong plucked-string model, in the song's own tuning and capo, with no audio samples.
- The app lives in the system tray, so I switch WebView2 to low-memory mode while it's hidden. In a development build that took it from about 440 MB to 25-50 MB.

## Outcome
Every feature planned for the first version works, and so does a later addition: strumming patterns entered with Ultimate Guitar's keyboard shortcuts. Rust and TypeScript unit tests cover the parsing, music theory, validation and backup logic. Next is shipping: an installer and auto-update.
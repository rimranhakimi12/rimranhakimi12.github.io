---
title: Nihongo Note
subtitle: A private desktop notebook for Japanese vocabulary, kanji, grammar and daily practice.
type: personal
role: Solo developer
period: { start: 2026-07-15 }
status: in-development
stack: [Electron, React, Tailwind CSS, Express, SQLite, Drizzle ORM]
cover: ./cover.png
coverAlt: Nihongo Note home screen with a daily streak, word of the day, activity chart and weak items to review
gallery:
  - { src: ./shot-1.png, alt: Words view with JLPT filters and a searchable vocabulary table, caption: Words }
  - { src: ./shot-2.png, alt: Practice session dialog asking a multiple-choice kana question, caption: Practice }
  - { src: ./shot-3.png, alt: Progress page with bar charts, goal calendar and kana mastery tiles, caption: Progress }
  - { src: ./shot-4.png, alt: Grammar lesson sheet with furigana, an example list and a tip callout, caption: Grammar }
# architecture: ./architecture.png
---

## Overview
I wanted somewhere to keep the Japanese I was learning that wasn't a public flashcard platform. Nihongo Note is a local-first desktop app for my own study. It stores vocabulary, kanji and grammar lessons in a local SQLite database and works offline, with no accounts and no cloud sync. On top of the notebook it adds multiple-choice practice, a daily goal and streak, and progress charts.

## Highlights
- Ran SQLite and an Express API inside Electron's main process instead of a separate backend. The API listens on a random loopback port and rejects any request without a per-launch token, which the sandboxed preload passes to the renderer.
- Kept the renderer locked down: context isolation and sandbox on, Node integration off, navigation and new windows blocked, a Content-Security-Policy, and DOMPurify on every piece of user HTML and Markdown.
- Made data changes safe. Migrations keep existing entries and IDs, imports validate every entry before writing any of them and skip duplicates, and backups use SQLite's online backup, so they are consistent while the app runs.
- Built practice on saved history. An item counts as weak while any of its last three answers was wrong, and "Review now" mixes words, kana and kanji questions in one round.
- Wrote grammar lessons in Markdown with `{漢字|かんじ}` furigana. The furigana becomes ruby markup before parsing, so its `|` never breaks a table.

## Testing and accessibility
Tests run on node:test under Electron's own Node runtime, because the native SQLite module is built for Electron. They use temporary databases and jsdom. A hidden Electron smoke test checks the built app's CSP and that Tab stays inside open dialogs. The whole app works from the keyboard, and a test fails the build if any text is smaller than 14px.

## Outcome
It is my daily study notebook and is still in active development. Next on the list are spaced repetition scheduling and full-text search across every note type. If I started again, I would set the design system up front instead of restyling every view partway through.
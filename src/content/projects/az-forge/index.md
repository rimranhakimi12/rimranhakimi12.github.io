---
title: AZ Forge
subtitle: Offline Windows desktop app for writing and practising AZ-900 exam-style questions.
type: personal
role: Solo developer
period: { start: 2026-11-05 }
status: in-development
stack: [Electron, React, TypeScript, SQLite, Tailwind CSS, Zod]
cover: ./cover.png
coverAlt: AZ Forge dashboard with practice summary cards and navigation in a warm neutral theme
gallery:
  - { src: ./shot-1.png, alt: Hot Spot question with labelled dropdown rows, caption: Dropdowns }
  - { src: ./shot-2.png, alt: Image-region Hot Spot question with clickable areas on a screenshot, caption: Image regions }
  - { src: ./shot-3.png, alt: Results review marking correct and incorrect answers with text labels, caption: Review }
  - { src: ./shot-4.png, alt: Question bank list with filters, sorting and an import notification, caption: Question bank }
# architecture: ./architecture.png
---

## Overview
I was studying for the Microsoft AZ-900 exam and wanted to practise the real question formats, not just multiple choice, without relying on an online service. AZ Forge is a personal, offline practice studio. I can write questions in it, organise them into a bank, run random practice sessions and review my results over time. Everything is stored locally in SQLite.

## Highlights
- Only the Electron main process can touch SQLite and the filesystem. The renderer runs sandboxed with context isolation and a CSP, and it talks to the main process through a small Promise-based preload API. Every IPC call checks its sender and validates its inputs.
- I put the question schemas (Zod) and the pure grading functions in shared code, so the editor, the player and the history snapshots all use the same rules. Grading supports exact-match and per-row partial credit, and only the first submission counts.
- Image-region Hot Spot questions store their answer areas as percentage rectangles. Zoom and window size therefore never change the grading. Every drag or click interaction also works with the keyboard or with labelled buttons, and the review screen uses text labels as well as colour.
- Schema changes are numbered SQL migrations. The app backs up the database before upgrading, rolls back if a migration fails, and refuses to open a newer database rather than resetting it.
- The Electron smoke test failed whenever its window was covered. I traced this to Windows occlusion detection: when the page counted as hidden, Chromium dropped the test's synthetic input. I fixed it by disabling that detection for the test process.

## Outcome
The app runs locally with seven question formats, `.azforge` ZIP import and export with integrity checks, and session history. It is covered by Vitest unit tests and an Electron smoke test. I keep a prioritised backlog of the issues I found. Next I want to add a timed exam mode and batch the database queries for larger banks.
---
title: Popcorn Trail
subtitle: Offline Windows app for tracking movies, anime, manga and light novels in one library.
type: personal
role: Solo developer
period: { start: 2026-10-28 }
status: in-development
stack: [Angular, Electron, NestJS, SQLite, TypeScript, Tailwind CSS]
cover: ./cover.png
coverAlt: Popcorn Trail home screen with a forest-night theme, a featured title carousel and gold popcorn accents
gallery:
  - { src: ./shot-1.png, alt: Library poster grid with search, filters and sort controls, caption: Library }
  - { src: ./shot-2.png, alt: Title details shown as a field-journal notebook page with related titles, caption: Details }
  - { src: ./shot-3.png, alt: Continue your trail shelf listing in-progress titles with episode and chapter numbers, caption: Continue }
  - { src: ./shot-4.png, alt: Thumbnail crop dialog with a portrait frame and zoom slider, caption: Cropping }
---

## Overview
I wanted one place to track everything I watch and read, without an account, a subscription or an online catalogue. Popcorn Trail is a Windows desktop app that keeps a personal library of movies, anime, manga and light novels on your own machine. It tracks status, ratings, publication state, progress and connected series, and it exports the whole library as a ZIP backup.

## Highlights
- Ran NestJS services inside Electron's main process behind an isolated preload bridge. The Angular UI calls typed IPC methods, so the app needs no HTTP server and no network.
- Put the IPC contracts and validation in a `shared/` layer used by both the UI and the backend. Each media type has its own rules: movies can't be ongoing, and anime tracks seasons and episodes while manga tracks volumes and chapters. When a title changes type, fields that don't fit the new type are cleared.
- Made restore all-or-nothing. A failed restore rolls back to the current library, and bad manifests or oversized backups are rejected with a clear error.
- Checked uploaded images by their file signature as well as the extension. Every thumbnail goes through a 2:3 or 16:9 crop, and startup cleanup removes orphaned image files.
- Covered the main flows with Node unit tests and about 25 Electron smoke scripts that drive the real built app, such as series linking, settings, cropping and status changes.

## Outcome
The app runs day to day from a development build. Recent work redesigned the details view as a field-journal notebook and added "Left off at" episode and chapter tracking. Packaging a Windows installer comes next. If I started again, I'd design the series data model before building the related-titles feature, so I wouldn't need the later fixes for series edge cases.
---
title: Baitul Rahmaniah
subtitle: A bilingual website and CMS that lets a Malaysian children's home publish its own news.
type: client
role: Full-stack developer
period: { start: 2026-09-01 }
status: in-development
stack: [Next.js, TypeScript, Strapi, PostgreSQL, Tailwind CSS]
cover: ./cover.png
coverAlt: Baitul Rahmaniah homepage hero with a header photo, the main navigation and a donation call to action
gallery:
  - { src: ./shot-1.png, alt: Events detail page with a photo carousel, caption: Events }
  - { src: ./shot-2.png, alt: Kids Profile page with cartoon portrait cards, caption: Kids }
  - { src: ./shot-3.png, alt: Strapi Preview panel showing a draft page on the website, caption: Preview }
# architecture: ./architecture.png
---

## Overview
Baitul Rahmaniah is a children's home whose staff needed to post events, photo albums, news and donation details themselves, in English and Malay. I built a Next.js App Router site on top of a headless Strapi 5 CMS, so staff edit content in Strapi and the website updates by itself. The site has Home, About, Events, Gallery, News, Donate and a Kids Profile page.

## Highlights
- Built English and Malay support with translated slugs. Language switching matches pages by document ID, and a missing Malay translation falls back to the whole English document, never field by field, so a page never shows a mix of the two languages.
- Treated the children's privacy as a hard requirement. Every uploaded photo is rotated upright and stripped of EXIF, XMP and IPTC metadata (such as phone GPS) before Strapi stores it. File names are replaced with random 128-bit names, and HEIC uploads are rejected by checking the file's content.
- Found and fixed a draft-access bypass: any request carrying an `Authorization` header could read unpublished content. Draft parameters are now stripped from every request and restored only for a token Strapi has verified. Regression tests cover this.
- Locked down the CMS roles at every start-up after finding that self-registration was on and new accounts could edit content and bank details.
- Added draft preview, so editors open an unpublished entry on the real website from Strapi's free Preview panel, using signed links and Next.js draft mode.

## Outcome
The prototype covers the agreed scope and the client has approved the design. Before launch, the work left is hardening the server, setting up backups, adding pagination and SEO basics. Writing a review backlog with priorities made the security problems visible early. Next time I would set up CI from the start, because today the tests run only by hand.
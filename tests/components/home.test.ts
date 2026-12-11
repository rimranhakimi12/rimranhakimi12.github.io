import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, expect, test } from 'vitest';
import About from '../../src/components/home/About.astro';
import Certificates from '../../src/components/home/Certificates.astro';
import Contact from '../../src/components/home/Contact.astro';
import Hero from '../../src/components/home/Hero.astro';
import Skills from '../../src/components/home/Skills.astro';
import Timeline from '../../src/components/home/Timeline.astro';

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

const timeline = [
  { kind: 'education', org: 'Uni', title: 'BSc', start: new Date('2021-09-01'), end: new Date('2025-06-30'), bullets: [] },
  { kind: 'freelance', org: 'Studio', title: 'Web Dev', start: new Date('2025-02-01'), bullets: ['Did things'] },
  { kind: 'internship', org: 'Tech', title: 'Intern', start: new Date('2024-06-01'), end: new Date('2024-09-30'), bullets: [] },
] as const;

const card = (n: number, type: 'client' | 'personal' = 'personal') => ({
  slug: `p${n}`, title: `Project ${n}`, type, meta: 'React · Electron', image: { src: `/c${n}.webp`, srcset: `/c${n}.webp 400w` },
});

test('hero: h1 is the name, two CTAs, monogram when there are no projects', async () => {
  const html = await container.renderToString(Hero);
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '';
  expect(h1.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()).toBe('Raja Imran Hakimi');
  expect(html).toMatch(/<a[^>]*href="#projects"[^>]*>[\s\S]*View projects/);
  expect(html).toMatch(/<a[^>]*href="#contact"[^>]*>[\s\S]*Get in touch/);
  expect(html).not.toMatch(/<img\b/);
  expect(html).toMatch(/data-monogram[^>]*aria-hidden="true"|aria-hidden="true"[^>]*data-monogram/);
});

test('hero: first three projects as static links, no motion controls', async () => {
  const html = await container.renderToString(Hero, { props: { cards: [card(1), card(2, 'client'), card(3), card(4)] } });
  for (const n of [1, 2, 3]) expect(html).toMatch(new RegExp(`<a[^>]*href="/projects/p${n}/"`));
  expect(html).not.toContain('/projects/p4/');
  expect(html).toContain('Client');
  expect(html).toMatch(/a few things I've built/);
  expect(html).not.toContain('data-hero-pause');
  expect(html).not.toContain('data-hero-loop');
  expect(html).not.toContain('data-monogram');
});

test('hero: shows only what exists when there are fewer than three projects', async () => {
  const html = await container.renderToString(Hero, { props: { cards: [card(1)] } });
  expect(html.match(/href="\/projects\//g)).toHaveLength(1);
});

test('timeline: newest first, Present for ongoing, kind labels', async () => {
  const html = await container.renderToString(Timeline, { props: { entries: timeline } });
  const order = ['Web Dev', 'Intern', 'BSc'].map((t) => html.indexOf(t));
  expect(order).toEqual([...order].sort((a, b) => a - b));
  expect(html).toContain('Feb 2025 – Present');
  expect(html).toContain('2021 – 2025'); // education shows years only
  for (const label of ['Education', 'Internship', 'Freelance']) expect(html).toContain(label);
});

test('certificates: verify links name the certificate', async () => {
  const html = await container.renderToString(Certificates, {
    props: { items: [{ name: 'Cloud Cert', issuer: 'AWS', date: new Date('2025-01-01'), verifyUrl: 'https://v.example/1' }] },
  });
  expect(html).toMatch(/<a[^>]*href="https:\/\/v.example\/1"[^>]*>[\s\S]*Verify[\s\S]*Cloud Cert[\s\S]*<\/a>/);
});

test('contact: mailto, copy button, socials, no form', async () => {
  const html = await container.renderToString(Contact);
  expect(html).toMatch(/href="mailto:[^"]+"/);
  expect(html).toMatch(/<button[^>]*data-copy="[^"]+@[^"]+"/);
  expect(html).toContain('GitHub');
  expect(html).toContain('LinkedIn');
  expect(html).not.toMatch(/<form\b/);
  expect(html).toMatch(/<section[^>]*id="contact"[^>]*class="[^"]*bg-rosewood|<section[^>]*class="[^"]*bg-rosewood[^"]*"[^>]*id="contact"/);
  expect(html).toContain('stitch');
  expect(html).toMatch(/font-hand[^>]*>\s*write to me at/);
  expect(html).toMatch(/data-envelope[^>]*bg-postcard|bg-postcard[^>]*data-envelope/);
  expect(html).toMatch(/data-copy-status[^>]*aria-live="polite"|aria-live="polite"[^>]*data-copy-status/);
});

test('about: postcard with bio, decorative stamp and postmark, link to the personal page', async () => {
  const html = await container.renderToString(About);
  const card = html.match(/<article[^>]*data-postcard[\s\S]*<\/article>/)?.[0] ?? '';
  expect(card).toMatch(/<h2 id="about-heading"/);
  expect(card).toMatch(/<div[^>]*aria-hidden="true"[^>]*data-postmark[\s\S]*Kuala Lumpur[\s\S]*\d{4}/);
  expect(card).toMatch(/<div[^>]*aria-hidden="true"[^>]*data-stamp/);
  expect(card).toMatch(/<a[^>]*href="\/about\/"[^>]*>[\s\S]*More about me/);
  expect(html).toMatch(/<section[^>]*class="[^"]*bg-eucalyptus[^"]*stitch|<section[^>]*class="[^"]*stitch[^"]*bg-eucalyptus/);
  expect(card).toMatch(/<p[^>]*font-hand[^>]*>\s*whoever's reading this/);
  expect(card).toMatch(/<article[^>]*bg-postcard/);
});

test('section ids match the nav anchors', async () => {
  const rendered = await Promise.all([
    container.renderToString(About),
    container.renderToString(Skills, { props: { groups: [{ group: 'Front-end', items: ['React'] }] } }),
    container.renderToString(Timeline, { props: { entries: timeline } }),
    container.renderToString(Certificates, { props: { items: [] } }),
    container.renderToString(Contact),
  ]);
  const ids = rendered.map((h) => h.match(/<section[^>]*id="([^"]+)"/)?.[1]);
  expect(ids).toEqual(['about', 'skills', 'timeline', 'certificates', 'contact']);
});

test('skills: groups follow their order field, not id order', async () => {
  const html = await container.renderToString(Skills, {
    props: {
      groups: [
        { group: 'Back-end', items: ['Node'], order: 2 },
        { group: 'Front-end', items: ['React'], order: 1 },
      ],
    },
  });
  expect(html.indexOf('Front-end')).toBeLessThan(html.indexOf('Back-end'));
});

test('timeline: trail artwork with photos only when photos exist', async () => {
  const photos = [1, 2, 3, 4].map((n) => ({ src: `/p${n}.webp`, srcset: `/p${n}.webp 400w` }));
  const withPhotos = await container.renderToString(Timeline, { props: { entries: timeline, photos } });
  const trail = withPhotos.match(/<div[^>]*data-trail[\s\S]*<\/svg>/)?.[0] ?? '';
  expect(withPhotos).toMatch(/data-trail[^>]*aria-hidden="true"|aria-hidden="true"[^>]*data-trail/);
  expect(trail).toContain('<svg');
  for (let n = 1; n <= 4; n++) expect(withPhotos).toContain(`/p${n}.webp`);

  const without = await container.renderToString(Timeline, { props: { entries: timeline } });
  expect(without).not.toContain('data-trail');
  expect(without).not.toMatch(/<img\b/);
});

test('skills: one index card, handwritten group names, items as a dotted line', async () => {
  const html = await container.renderToString(Skills, { props: { groups: [{ group: 'Front-end', items: ['React', 'Astro'] }] } });
  expect(html).toContain('What I work with');
  expect(html).toMatch(/<dt[^>]*font-hand[^>]*>\s*Front-end\s*<\/dt>/);
  expect(html).toMatch(/<dd[^>]*>\s*React · Astro\s*<\/dd>/);
  expect(html).toMatch(/class="[^"]*\btape\b[^"]*"[^>]*aria-hidden="true"|aria-hidden="true"[^>]*class="[^"]*\btape\b/);
});

test('timeline: year markers, kind colours, Study & work heading', async () => {
  const html = await container.renderToString(Timeline, { props: { entries: timeline } });
  const years = ['2025', '2024', '2021'].map((y) => html.indexOf(`>${y}<`));
  expect(years.every((i) => i > -1)).toBe(true);
  expect(years).toEqual([...years].sort((a, b) => a - b));
  expect(html).toContain('Study &amp; work');
  expect(html).toMatch(/bg-rosewood[^>]*>\s*Freelance/);
  expect(html).toMatch(/bg-mauve[^>]*>\s*Internship/);
  expect(html).toMatch(/bg-eucalyptus[^>]*>\s*Education/);
});

test('timeline: captions only for photos that have one', async () => {
  const photos = [{ src: '/p1.webp', caption: 'on booth duty' }, { src: '/p2.webp' }];
  const html = await container.renderToString(Timeline, { props: { entries: timeline, photos } });
  expect(html).toContain('on booth duty');
  expect(html.match(/data-caption/g)).toHaveLength(2); // desktop board + mobile strip, p1 only
});

test('timeline: trail photos stay absolutely placed and the reveal mask scales with the board', async () => {
  const photos = [1, 2].map((n) => ({ src: `/p${n}.webp` }));
  const html = await container.renderToString(Timeline, { props: { entries: timeline, photos } });
  const board = html.match(/<div[^>]*data-trail[\s\S]*?<\/div>\s*<ul/)?.[0] ?? '';
  // A `relative` class would override `absolute` and drop the photos into normal flow, off the trail.
  for (const fig of board.match(/<figure[^>]*>/g) ?? []) expect(fig).not.toMatch(/\brelative\b/);
  // non-scaling-stroke on the mask path measures the dash in screen px, so a tall board is never fully revealed.
  expect(board).not.toMatch(/class="trail-draw"[^>]*non-scaling-stroke/);
});

test('certificates: empty state is a photo-corner slot', async () => {
  const html = await container.renderToString(Certificates, { props: { items: [] } });
  expect(html).toMatch(/font-hand[^>]*>\s*saving this spot/);
  expect(html).toContain("I'm working toward my first certifications.");
  expect(html).toMatch(/data-corners[^>]*aria-hidden="true"|aria-hidden="true"[^>]*data-corners/);
});

test('hero: a focused or hovered card comes to the front of the overlapping stack', async () => {
  const html = await container.renderToString(Hero, { props: { cards: [card(1), card(2), card(3)] } });
  const items = html.match(/<li[^>]*>/g) ?? [];
  expect(items).toHaveLength(3);
  for (const li of items) expect(li).toMatch(/xl:focus-within:z-40[\s\S]*xl:hover:z-40|xl:hover:z-40[\s\S]*xl:focus-within:z-40/);
});

test('hero: stacked cards are centred, so an odd last card does not sit alone on the left', async () => {
  const html = await container.renderToString(Hero, { props: { cards: [card(1), card(2), card(3)] } });
  expect(html).toMatch(/<ul[^>]*class="[^"]*flex-wrap[^"]*justify-center/);
});

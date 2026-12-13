import { getContainerRenderer } from '@astrojs/react';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { loadRenderers } from 'astro:container';
import { beforeAll, expect, test } from 'vitest';
import Favourites from '../../src/components/about/Favourites.astro';
import Hobbies from '../../src/components/about/Hobbies.astro';
import Stats from '../../src/components/about/Stats.astro';
import Tinkering from '../../src/components/about/Tinkering.astro';
import HomeAbout from '../../src/components/home/About.astro';
import AboutView from '../../src/components/about/AboutView.astro';
import guitar from '../../src/content/about/guitar-1.jpg';

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ renderers: await loadRenderers([getContainerRenderer()]) });
});

test('home About section links to the personal page', async () => {
  const html = await container.renderToString(HomeAbout);
  expect(html).toMatch(/<a[^>]*href="\/about\/"[^>]*>[\s\S]*More about me/);
});

test('each personal section renders nothing when its list is empty', async () => {
  for (const [Component, prop] of [
    [Hobbies, 'items'],
    [Tinkering, 'items'],
    [Favourites, 'items'],
    [Stats, 'items'],
  ] as const) {
    const html = await container.renderToString(Component, { props: { [prop]: [] } });
    // Ignore the component's hoisted <script>; the markup itself must be empty.
    expect(html.replace(/<script\b[^>]*><\/script>/g, '').trim()).toBe('');
  }
});

test('sections render their items', async () => {
  const hobbies = await container.renderToString(Hobbies, { props: { items: [{ title: 'Guitar', text: 'Strum', photos: [] }] } });
  expect(hobbies).toMatch(/<h3[^>]*>Guitar<\/h3>/);
  expect(hobbies).not.toContain('data-hobby-trail'); // one row: nothing to weave between
  const two = await container.renderToString(Hobbies, {
    props: { items: [{ title: 'Guitar', text: 'Strum', photos: [] }, { title: 'Gym', text: 'Lift', photos: [] }] },
  });
  expect(two).toMatch(/<svg[^>]*data-hobby-trail[^>]*aria-hidden="true"|<svg[^>]*aria-hidden="true"[^>]*data-hobby-trail/);
  const tinkering = await container.renderToString(Tinkering, {
    props: { items: [{ title: 'PC building', text: 'Builds', kit: ['Ryzen 5', '27" monitor'] }, { title: 'Editing', text: 'Cuts', kit: [] }] },
  });
  const [pc, editing] = tinkering.split(/<article\b/).slice(1);
  expect(pc).toMatch(/<h3[^>]*>PC building<\/h3>[\s\S]*The kit[\s\S]*<li[^>]*>Ryzen 5<\/li>[\s\S]*<li[^>]*>27&quot; monitor<\/li>/);
  expect(editing).toMatch(/<h3[^>]*>Editing<\/h3>/);
  expect(editing).not.toContain('The kit');
  const stats = await container.renderToString(Stats, { props: { items: [{ value: '+12', label: 'Songs learned' }] } });
  expect(stats).toContain('+12');
  expect(stats).toContain('Songs learned');
  expect(stats).toMatch(/class="ticket[^"]*bg-postcard/); // each stat is a ticket stub
});

test('hobby photos stack, top card first, with a shuffle button only when there is more than one', async () => {
  const photo = (alt: string) => ({ src: guitar, alt });
  const html = await container.renderToString(Hobbies, {
    props: {
      items: [
        { title: 'Manga', text: 'Read', photos: [photo('One'), photo('Two'), photo('Three')] },
        { title: 'Guitar', text: 'Strum', photos: [photo('Solo')] },
      ],
    },
  });
  const [manga, guitarItem] = html.split(/<li\b/).slice(1);
  expect([...manga.matchAll(/data-pos="(\d)"/g)].map((m) => m[1])).toEqual(['0', '1', '2']);
  expect([...manga.matchAll(/alt="([^"]+)"/g)].map((m) => m[1])).toEqual(['One', 'Two', 'Three']);
  expect(manga).toMatch(/<button[^>]*type="button"[^>]*data-stack-next[^>]*aria-label="Show next Manga photo"/);
  expect(guitarItem).toContain('alt="Solo"');
  expect(guitarItem).not.toMatch(/<button/);
});

// Fixture data: the content store is not available to tests on a fresh clone (CI).
const aboutData = {
  greeting: "Hey, I'm Imran.",
  hobbies: [{ title: 'Guitar', text: 'Strum', photos: [] }],
  tinkering: [{ title: 'PC building', text: 'Builds', kit: [] }],
  favourites: [{ title: 'Fav', kind: 'Anime' }],
  stats: [{ value: '+1', label: 'Songs' }],
};

test('about page: text-only hero, every section, links back to projects and contact', async () => {
  const html = await container.renderToString(AboutView, { props: { data: aboutData }, slots: { default: '<p>Intro</p>' } });
  const hero = html.match(/<header[^>]*data-about-hero[\s\S]*?<\/header>/)?.[0] ?? '';
  expect(hero).toMatch(/<h1[^>]*>[\s\S]*Hey, I(?:'|&#39;)m Imran\.[\s\S]*<\/h1>/);
  expect(hero).not.toMatch(/<img\b/);
  for (const heading of ['Things I enjoy', 'Side quests', 'Favourites shelf', 'Fun numbers']) {
    expect(html).toContain(heading);
  }
  expect(html).toMatch(/href="\/#projects"/);
  expect(html).toMatch(/href="\/#contact"/);
});

test('about page: large greeting, decorative aside, thanks on a stitched rosewood band', async () => {
  const html = await container.renderToString(AboutView, { props: { data: aboutData }, slots: { default: '<p>Intro</p>' } });
  const hero = html.match(/<header[^>]*data-about-hero[\s\S]*?<\/header>/)?.[0] ?? '';
  expect(hero).toMatch(/<h1[^>]*font-light/);
  expect(hero).toMatch(/aria-hidden="true"[^>]*>[\s\S]*the off-duty bits/);
  const thanks = html.match(/<section[^>]*aria-labelledby="thanks-heading"[^>]*>/)?.[0] ?? '';
  expect(thanks).toContain('bg-rosewood');
  expect(thanks).toContain('stitch');
});

test('hobbies: editorial head, taped stacks, handwritten counter, trail mask scales with the list', async () => {
  const html = await container.renderToString(Hobbies, {
    props: {
      items: [
        { title: 'Guitar', text: 'Strum', photos: [{ src: guitar, alt: 'Solo' }] },
        { title: 'Manga', text: 'Read', photos: [{ src: guitar, alt: 'One' }, { src: guitar, alt: 'Two' }] },
      ],
    },
  });
  expect(html).toContain('data-head-rule');
  expect(html.match(/class="[^"]*\btape\b[^"]*"[^>]*aria-hidden="true"|aria-hidden="true"[^>]*class="[^"]*\btape\b/g)).toHaveLength(2);
  expect(html).toMatch(/font-hand[^>]*>[\s\S]*data-stack-count/);
  expect(html).not.toMatch(/class="trail-draw[^"]*"[^>]*non-scaling-stroke/);
  expect(html.match(/data-stack-next/g)).toHaveLength(1); // single-photo hobby has no shuffle
});

test('side quests: cream cards on a stitched eucalyptus band, kit as a ticket, no numbering', async () => {
  const html = await container.renderToString(Tinkering, {
    props: {
      items: [
        { title: 'PC building', text: 'Builds', kit: ['Ryzen 5'] },
        { title: 'Editing', text: 'Cuts', kit: [] },
      ],
    },
  });
  expect(html).toMatch(/<section[^>]*class="[^"]*bg-eucalyptus/);
  expect(html).toContain('stitch');
  expect(html).toContain('Side quests');
  expect(html.match(/<article[^>]*bg-postcard/g)).toHaveLength(2);
  expect(html.match(/class="[^"]*\bticket\b/g)).toHaveLength(1); // the no-kit card has no ticket
  expect(html).not.toMatch(/>\s*0[1-9]\s*</);
});

test('favourites and numbers: editorial heads, taped framed covers, handwritten aside', async () => {
  const favs = await container.renderToString(Favourites, { props: { items: [{ title: 'Fav', kind: 'Anime', image: guitar }] } });
  expect(favs).toContain('data-head-rule');
  expect(favs).toMatch(/class="[^"]*\btape\b[^"]*"[^>]*aria-hidden="true"|aria-hidden="true"[^>]*class="[^"]*\btape\b/);
  expect(favs).toMatch(/bg-postcard[\s\S]*alt="Fav cover"/);
  const stats = await container.renderToString(Stats, { props: { items: [{ value: '+1', label: 'Songs' }] } });
  expect(stats).toContain('data-head-rule');
  expect(stats).toMatch(/aria-hidden="true"[^>]*>\s*and counting\./);
});

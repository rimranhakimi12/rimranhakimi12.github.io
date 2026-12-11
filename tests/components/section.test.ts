import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, expect, test } from 'vitest';
import FramedShot from '../../src/components/home/FramedShot.astro';
import Section from '../../src/components/home/Section.astro';

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

test('section: classic head by default (About page unchanged)', async () => {
  const html = await container.renderToString(Section, { props: { id: 'x', label: 'L', heading: 'H' } });
  expect(html).not.toContain('data-head-rule');
  expect(html).toContain('max-w-5xl');
});

test('section: editorial head adds a decorative rule and wider container', async () => {
  const html = await container.renderToString(Section, { props: { id: 'x', label: 'L', heading: 'H', head: 'editorial' } });
  expect(html).toMatch(/data-head-rule[^>]*aria-hidden="true"|aria-hidden="true"[^>]*data-head-rule/);
  expect(html).toContain('max-w-6xl');
  expect(html).toMatch(/<h2 id="x-heading"/);
});

test('framed shot: type tag and caption are decorative, image keeps its alt', async () => {
  const html = await container.renderToString(FramedShot, {
    props: { image: { src: '/a.webp', alt: 'Cover' }, sizes: '18rem', type: 'client', caption: { title: 'Site', meta: 'Next.js · Strapi' } },
  });
  expect(html).toMatch(/<span[^>]*aria-hidden="true"[^>]*>\s*Client\s*<\/span>/);
  expect(html).toContain('bg-rosewood');
  expect(html).toMatch(/alt="Cover"/);
  expect(html).toContain('Next.js · Strapi');
});

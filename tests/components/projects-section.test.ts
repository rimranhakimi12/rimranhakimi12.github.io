import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, expect, test } from 'vitest';
import ProjectSpread from '../../src/components/home/ProjectSpread.astro';

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

const base = {
  slug: 'site', title: 'Site', subtitle: 'A site.', type: 'client' as const, role: 'Full-stack developer',
  period: { start: new Date('2026-09-01') }, status: 'in-development' as const,
  stack: ['Next.js', 'Strapi', 'PostgreSQL'], cover: { src: '/cover.webp', alt: 'Cover alt' }, behind: { src: '/shot.webp' },
};

test('spread: one link to the case study, ticket facts, full stack', async () => {
  const html = await container.renderToString(ProjectSpread, { props: { project: base } });
  expect(html.match(/href="\/projects\/site\/"/g)).toHaveLength(1);
  expect(html).toMatch(/<dl[\s\S]*Role[\s\S]*Full-stack developer[\s\S]*Since[\s\S]*Sep 2026[\s\S]*Status[\s\S]*In development[\s\S]*<\/dl>/);
  expect(html).toContain('Next.js · Strapi · PostgreSQL');
  expect(html).toContain('/shot.webp');
  expect(html).toMatch(/alt="Cover alt"/);
});

test('spread: ended project shows Period range', async () => {
  const html = await container.renderToString(ProjectSpread, {
    props: { project: { ...base, period: { start: new Date('2026-09-01'), end: new Date('2027-01-31') } } },
  });
  expect(html).toContain('Sep 2026 – Jan 2027');
  expect(html).not.toMatch(/>\s*Since\s*</);
});

test('spread: no gallery means no tucked-behind screenshot', async () => {
  const { behind: _behind, ...noGallery } = base;
  const html = await container.renderToString(ProjectSpread, { props: { project: noGallery } });
  expect(html.match(/<img\b/g)).toHaveLength(1);
});

test('spread: the ticket and type tag let clicks through to the case-study link', async () => {
  const html = await container.renderToString(ProjectSpread, { props: { project: base } });
  expect(html).toMatch(/<dl[^>]*class="[^"]*ticket[^"]*pointer-events-none/);
  expect(html).toMatch(/<span[^>]*pointer-events-none[^>]*>\s*Client\s*<\/span>/);
});

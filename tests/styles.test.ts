import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// jsdom cannot compute these styles, so pin the rules in the stylesheet itself.
const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');

test('focus ring switches to mist on dark and coloured bands, back to mauve on cream cards', () => {
  expect(css).toMatch(
    /\.bg-ink :focus-visible,\s*\.bg-slate :focus-visible,\s*\.bg-eucalyptus :focus-visible,\s*\.bg-rosewood :focus-visible,\s*dialog :focus-visible\s*\{\s*outline-color: var\(--color-mist\);/,
  );
  // Must come after the rule above so it wins at equal specificity.
  const mist = css.indexOf('.bg-rosewood :focus-visible');
  const cream = css.search(/\.bg-postcard :focus-visible\s*\{\s*outline-color: var\(--color-mauve\);/);
  expect(cream).toBeGreaterThan(mist);
});

test('new palette tokens and handwriting font', () => {
  expect(css).toContain('--color-eucalyptus: #4f6660;');
  expect(css).toContain('--color-rosewood: #94585a;');
  expect(css).toMatch(/--font-hand: "Caveat Variable"/);
});

test('focused elements are not hidden under the mobile sticky header', () => {
  expect(css).toMatch(/html\s*\{[^}]*scroll-padding-top: 4rem/);
  expect(css).toMatch(/@media \(min-width: 64rem\)\s*\{\s*html\s*\{\s*scroll-padding-top: 0/);
});

test('case-study write-up rules are scoped; the shared case-body stays justified for the About intro', () => {
  expect(css).toMatch(/\.case-study \.case-body/);
  expect(css).toMatch(/\.case-body\s*\{[\s\S]*?& p\s*\{[^}]*text-justify/);
});

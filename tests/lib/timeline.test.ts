import { expect, test } from 'vitest';
import { groupByYear } from '../../src/lib/timeline';

test('groups by start year, newest year and entry first', () => {
  const e = (t: string, d: string) => ({ title: t, start: new Date(d) });
  const groups = groupByYear([e('a', '2025-08-01'), e('b', '2026-06-01'), e('c', '2026-09-01'), e('d', '2023-01-01')]);
  expect(groups.map((g) => g.year)).toEqual([2026, 2025, 2023]);
  expect(groups[0].entries.map((x) => x.title)).toEqual(['c', 'b']);
});

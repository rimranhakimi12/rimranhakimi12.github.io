import { expect, test } from 'vitest';
import { formatPeriod, formatProjectPeriod } from '../../src/lib/format';

test('ongoing period shows Present', () => {
  expect(formatPeriod(new Date('2025-01-15'))).toBe('Jan 2025 – Present');
});

test('closed period shows both months', () => {
  expect(formatPeriod(new Date('2024-06-01'), new Date('2024-09-30'))).toBe('Jun 2024 – Sep 2024');
});

test('project period: ongoing reads Since', () => {
  expect(formatProjectPeriod(new Date('2026-09-01'))).toEqual({ label: 'Since', value: 'Sep 2026' });
});

test('project period: ended shows the range', () => {
  expect(formatProjectPeriod(new Date('2026-09-01'), new Date('2027-01-31'))).toEqual({ label: 'Period', value: 'Sep 2026 – Jan 2027' });
});

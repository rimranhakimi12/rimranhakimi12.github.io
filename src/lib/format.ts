const monthYear = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric', timeZone: 'UTC' });

export function formatPeriod(start: Date, end?: Date): string {
  return `${monthYear.format(start)} – ${end ? monthYear.format(end) : 'Present'}`;
}

/** Year-only range, for entries whose months aren't meaningful (e.g. study). */
export function formatYears(start: Date, end?: Date): string {
  return `${start.getUTCFullYear()} – ${end ? end.getUTCFullYear() : 'Present'}`;
}

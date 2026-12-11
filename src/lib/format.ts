const monthYear = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric', timeZone: 'UTC' });

export function formatPeriod(start: Date, end?: Date): string {
  return `${monthYear.format(start)} – ${end ? monthYear.format(end) : 'Present'}`;
}

/** Year-only range, for entries whose months aren't meaningful (e.g. study). */
export function formatYears(start: Date, end?: Date): string {
  return `${start.getUTCFullYear()} – ${end ? end.getUTCFullYear() : 'Present'}`;
}

/** Ticket-stub date for a project: "Since Sep 2026" while ongoing, the full range once it has ended. */
export function formatProjectPeriod(start: Date, end?: Date): { label: 'Since' | 'Period'; value: string } {
  return end
    ? { label: 'Period', value: `${monthYear.format(start)} – ${monthYear.format(end)}` }
    : { label: 'Since', value: monthYear.format(start) };
}

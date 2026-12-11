/** Timeline entries grouped by UTC start year: newest year first, newest entry first within a year. */
export function groupByYear<T extends { start: Date }>(entries: readonly T[]): { year: number; entries: T[] }[] {
  const sorted = [...entries].sort((a, b) => b.start.getTime() - a.start.getTime());
  const groups: { year: number; entries: T[] }[] = [];
  for (const entry of sorted) {
    const year = entry.start.getUTCFullYear();
    const last = groups.at(-1);
    if (last?.year === year) last.entries.push(entry);
    else groups.push({ year, entries: [entry] });
  }
  return groups;
}

/**
 * The caption for a photo path, matched on its filename ignoring case. Windows checkouts can
 * keep a different filename case than git (and the Linux build) has, so exact matching would
 * silently drop captions on deploy.
 */
export function photoCaption(path: string, captions: ReadonlyMap<string, string>): string | undefined {
  const name = (path.split('/').pop() ?? '').toLowerCase();
  for (const [file, caption] of captions) if (file.toLowerCase() === name) return caption;
  return undefined;
}

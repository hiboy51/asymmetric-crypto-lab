/** Formats a decimal big-integer string with thin-space digit groups of three. */
export function groupDigits(value: string, groupSize = 3): string {
  if (!/^\d+$/.test(value)) return value;
  const parts: string[] = [];
  for (let end = value.length; end > 0; end -= groupSize) {
    parts.unshift(value.slice(Math.max(0, end - groupSize), end));
  }
  return parts.join('\u2009');
}

export function formatDuration(ms: number): string {
  return ms < 10 ? `${ms.toFixed(1)} ms` : `${Math.round(ms)} ms`;
}

export function truncateMiddle(value: string, max = 28): string {
  if (value.length <= max) return value;
  const keep = Math.floor((max - 1) / 2);
  return `${value.slice(0, keep)}…${value.slice(-keep)}`;
}

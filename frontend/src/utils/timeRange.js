export const AUTO_REFRESH_MS = 15_000;

export const TIME_RANGES = [
  { key: '1h', label: '1 jam', shortLabel: '1j', hours: 1 },
  { key: '24h', label: '24 jam', shortLabel: '24j', hours: 24 },
  { key: '7d', label: '7 hari', shortLabel: '7h', hours: 168 },
  { key: '30d', label: '30 hari', shortLabel: '30h', hours: 720 },
];

export function getTimeRangeLabel(hours) {
  const match = TIME_RANGES.find((item) => item.hours === Number(hours));
  if (match) return match.label;
  if (Number(hours) >= 24 && Number(hours) % 24 === 0) {
    return `${Number(hours) / 24} hari`;
  }
  return `${hours} jam`;
}

export function getTimeRangeBounds(hours) {
  const now = Date.now();
  const safeHours = Math.max(1, Number(hours) || 24);
  return {
    from: new Date(now - safeHours * 3_600_000).toISOString(),
    to: new Date(now).toISOString(),
  };
}

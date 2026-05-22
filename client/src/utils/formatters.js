/**
 * Shared formatting utilities for the client.
 */

/** Format a Date (or date string) to YYYY-MM-DD */
export const formatDate = (date) => {
  const d = date instanceof Date ? date : new Date(date);
  return d.toISOString().slice(0, 10);
};

/** Subtract `days` from a Date and return a new Date */
export const subtractDays = (date, days) => {
  const d = new Date(date);
  d.setDate(d.getDate() - days);
  return d;
};

/** Format a number with comma separators */
export const formatNumber = (value) => {
  if (value === null || value === undefined) return '—';
  return Number(value).toLocaleString();
};

/** Format a ratio (0–1) as a percentage string e.g. "42.3%" */
export const formatPercent = (value, decimals = 1) => {
  if (value === null || value === undefined) return '—';
  return `${(Number(value) * 100).toFixed(decimals)}%`;
};

/** Format seconds into "Xm Ys" */
export const formatDuration = (seconds) => {
  if (seconds === null || seconds === undefined) return '—';
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
};

/** Format a number as a USD dollar amount */
export const formatCurrency = (value, currency = 'USD') => {
  if (value === null || value === undefined) return '—';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value);
};

/** Format ROI as a percentage with sign e.g. "+120.5%" */
export const formatROI = (cost, revenue) => {
  if (!cost || cost === 0) return '—';
  const roi = ((revenue - cost) / cost) * 100;
  const sign = roi >= 0 ? '+' : '';
  return `${sign}${roi.toFixed(1)}%`;
};

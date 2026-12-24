/** "2023-11-20" -> "20 Nov 2023" (parsed as a local date so it never shifts a day). */
export const formatDate = (value) => {
  if (!value) return '—';
  const [y, m, d] = String(value).slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return String(value);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

/** Location record -> "Main HQ · 2nd Floor · Room 201" */
export const locationLabel = (record) =>
  record ? [record.building, record.floor, record.room].filter(Boolean).join(' · ') : '';

/** Case-insensitive "does any of these values contain the search text". */
export const matches = (query, ...values) => {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return true;
  return values.some((v) => String(v ?? '').toLowerCase().includes(q));
};

/** 1234.5 -> "1,234.5" */
export const formatNumber = (n) => Number(n || 0).toLocaleString('en-US');

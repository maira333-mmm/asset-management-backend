/**
 * Data table in the Ledgerline style: uppercase muted headers on the page colour,
 * roomy rows with thin dividers.
 *   columns: [{ key, label, render?(row), className? }]
 *   data:    array of rows        actions: optional (row) => buttons
 *   emptyText: shown when there are no rows      rowKey: (row, i) => key
 */
export default function Table({ columns, data, actions, emptyText = 'Nothing here yet.', rowKey, onRowClick }) {
  const rows = Array.isArray(data) ? data : [];
  const colCount = columns.length + (actions ? 1 : 0);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-canvas border-y border-line">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-5 py-3 text-left text-xs font-semibold uppercase tracking-[0.06em] text-muted ${
                  col.headerClassName || ''
                }`}
              >
                {col.label}
              </th>
            ))}
            {actions && (
              <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-[0.06em] text-muted">
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={colCount} className="px-5 py-10 text-center text-muted">
                {emptyText}
              </td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <tr
                key={rowKey ? rowKey(row, i) : row.id ?? i}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`border-b border-line last:border-b-0 transition-colors hover:bg-canvas/60 ${
                  onRowClick ? 'cursor-pointer' : ''
                }`}
              >
                {columns.map((col) => (
                  <td key={col.key} className={`px-5 py-3.5 align-middle text-ink ${col.className || ''}`}>
                    {col.render ? col.render(row) : row[col.key] ?? '—'}
                  </td>
                ))}
                {actions && (
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center justify-end gap-1">{actions(row)}</div>
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

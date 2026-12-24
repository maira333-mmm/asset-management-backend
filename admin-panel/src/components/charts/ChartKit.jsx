/**
 * Shared pieces for the Overview charts (built on Recharts).
 * Colours: a validated categorical palette (teal first, matching the brand), plus fixed
 * status colours that always mean the same thing (Available = green, Assigned = blue ...).
 */
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { loadColors } from '../../theme/colors';

/** Categorical hues, always assigned in this order (checked for colour-blind separation). */
export const SERIES = ['#0a87a4', '#f47230', '#6a4ce2', '#f2a600', '#ee7fac', '#257de0', '#c2577a', '#008a17'];
export const OTHER_COLOR = '#9aa1ad';

/** Asset status colours (reserved for status, never reused as a series colour). */
export const STATUS_COLORS = {
  Available: '#2e7d4f',
  Assigned: '#2f6fb0',
  'Under Maintenance': '#b26a00',
  Retired: '#b3261e',
};
export const STATUS_ORDER = ['Available', 'Assigned', 'Under Maintenance', 'Retired'];

/** Axis, grid and surface colours taken from the current theme (SVG attributes need real colours). */
export const chartTheme = () => {
  const c = loadColors();
  return {
    surface: c.surface,
    text: c.text,
    tick: { fill: c.text, fillOpacity: 0.62, fontSize: 12 },
    grid: `${c.text}14`,
    cursor: { fill: `${c.text}0d` },
  };
};

/** Keeps the top `max - 1` items and folds the rest into "Other". */
export const topN = (rows, max = 8, valueKey = 'value') => {
  const sorted = [...rows].sort((a, b) => b[valueKey] - a[valueKey]);
  if (sorted.length <= max) return sorted;
  const head = sorted.slice(0, max - 1);
  const rest = sorted.slice(max - 1).reduce((sum, r) => sum + r[valueKey], 0);
  return [...head, { name: 'Other', [valueKey]: rest, isOther: true }];
};

/** Card that frames one chart: title, one-line explanation, optional right-side note. */
export function ChartCard({ title, subtitle, aside, children, className = '', height = 280 }) {
  return (
    <section className={`rounded-[14px] border border-line bg-surface p-5 ${className}`}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-[1.15rem] leading-tight text-ink">{title}</h3>
          {subtitle && <p className="mt-0.5 text-[13px] text-muted">{subtitle}</p>}
        </div>
        {aside}
      </div>
      <div style={{ height }}>{children}</div>
    </section>
  );
}

/** Tooltip box in the app's style. Works for bar, area and pie charts. */
export function ChartTooltip({ active, payload, label, unit = '', labelFormatter }) {
  if (!active || !payload || payload.length === 0) return null;
  const title = labelFormatter ? labelFormatter(label, payload) : label ?? payload[0]?.name;
  const total = payload.length > 1 ? payload.reduce((s, p) => s + (Number(p.value) || 0), 0) : null;
  return (
    <div className="min-w-40 rounded-lg border border-line bg-surface px-3 py-2.5 text-[13px] shadow-[0_8px_24px_rgba(15,23,42,0.14)]">
      {title !== undefined && <p className="mb-1.5 font-semibold text-ink">{title}</p>}
      <ul className="space-y-1">
        {payload.map((p) => (
          <li key={`${p.dataKey}-${p.name}`} className="flex items-center gap-2 text-ink">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-sm"
              style={{ background: p.color || p.payload?.fill || p.payload?.color }}
            />
            <span className="flex-1 text-muted">{p.name}</span>
            <span className="font-semibold tabular-nums">
              {p.value}
              {unit}
            </span>
          </li>
        ))}
      </ul>
      {total !== null && (
        <p className="mt-1.5 flex justify-between border-t border-line pt-1.5 text-muted">
          <span>Total</span>
          <span className="font-semibold text-ink tabular-nums">
            {total}
            {unit}
          </span>
        </p>
      )}
    </div>
  );
}

/**
 * Clickable legend: each item shows colour, name and value. Clicking toggles that
 * series on/off (or runs onItemClick, e.g. to open a filtered list).
 *   items: [{ key, name, color, value? }]   hidden: Set of keys switched off
 */
export function ChartLegend({ items, hidden = new Set(), onToggle, className = '' }) {
  return (
    <ul className={`flex flex-wrap gap-x-4 gap-y-2 text-[13px] ${className}`}>
      {items.map((item) => {
        const off = hidden.has(item.key);
        return (
          <li key={item.key}>
            <button
              type="button"
              onClick={onToggle ? () => onToggle(item.key) : undefined}
              disabled={!onToggle}
              title={onToggle ? (off ? `Show ${item.name}` : `Hide ${item.name}`) : undefined}
              className={`flex items-center gap-2 rounded-md px-1 py-0.5 text-left transition-opacity ${
                onToggle ? 'hover:bg-canvas' : 'cursor-default'
              } ${off ? 'opacity-40' : ''}`}
            >
              <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: item.color }} />
              <span className={`text-ink ${off ? 'line-through' : ''}`}>{item.name}</span>
              {item.value !== undefined && <span className="font-semibold text-ink tabular-nums">{item.value}</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Donut with the total in the middle and a labelled legend beside it.
 *   data: [{ key, name, value, color }]   onSliceClick(row)   centerLabel
 */
export function DonutChart({ data, centerLabel = 'Total', onSliceClick, height = 240 }) {
  const visible = data.filter((d) => d.value > 0);
  const total = visible.reduce((s, d) => s + d.value, 0);
  return (
    <div className="flex h-full flex-col items-center gap-4 sm:flex-row">
      <div className="relative h-full min-h-[200px] w-full sm:w-1/2" style={{ maxHeight: height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={visible}
              dataKey="value"
              nameKey="name"
              innerRadius="62%"
              outerRadius="92%"
              paddingAngle={visible.length > 1 ? 1.5 : 0}
              stroke={chartTheme().surface}
              strokeWidth={2}
              isAnimationActive
              onClick={onSliceClick ? (slice) => onSliceClick(slice?.payload?.payload || slice?.payload || slice) : undefined}
              style={{ cursor: onSliceClick ? 'pointer' : 'default', outline: 'none' }}
            >
              {visible.map((d) => (
                <Cell key={d.key} fill={d.color} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="font-heading text-3xl leading-none text-ink">{total}</p>
            <p className="mt-1 text-xs text-muted">{centerLabel}</p>
          </div>
        </div>
      </div>
      <ul className="w-full space-y-2 sm:w-1/2">
        {data.map((d) => {
          const pct = total ? Math.round((d.value / total) * 100) : 0;
          return (
            <li key={d.key}>
              <button
                type="button"
                onClick={onSliceClick ? () => onSliceClick(d) : undefined}
                disabled={!onSliceClick}
                className={`flex w-full items-center gap-2.5 rounded-md px-1.5 py-1 text-left text-sm ${
                  onSliceClick ? 'hover:bg-canvas' : 'cursor-default'
                }`}
              >
                <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: d.color }} />
                <span className="flex-1 truncate text-ink">{d.name}</span>
                <span className="font-semibold text-ink tabular-nums">{d.value}</span>
                <span className="w-10 text-right text-xs text-muted tabular-nums">{pct}%</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Empty chart placeholder. */
export function NoData({ text = 'No data yet.' }) {
  return <div className="grid h-full place-items-center text-sm text-muted">{text}</div>;
}

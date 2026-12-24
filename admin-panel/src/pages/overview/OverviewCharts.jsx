import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartLegend, ChartTooltip, NoData, SERIES, chartTheme } from '../../components/charts/ChartKit';

const clickRow = (handler) => (bar) => handler?.(bar?.payload ?? bar);

/**
 * One series of bars (a magnitude per category).
 *   horizontal: bars run left-to-right with names on the left (good for long names)
 */
export function SingleBarChart({ data, color = SERIES[0], horizontal = false, unit = '', seriesName = 'Count', onBarClick }) {
  const t = chartTheme();
  if (!data || data.length === 0 || data.every((d) => !d.value)) return <NoData />;
  const clickable = Boolean(onBarClick);
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        layout={horizontal ? 'vertical' : 'horizontal'}
        margin={{ top: 18, right: horizontal ? 36 : 8, bottom: 0, left: horizontal ? 8 : -12 }}
      >
        <CartesianGrid stroke={t.grid} vertical={horizontal} horizontal={!horizontal} />
        {horizontal ? (
          <>
            <XAxis type="number" tick={t.tick} axisLine={false} tickLine={false} allowDecimals={false} unit={unit} />
            <YAxis type="category" dataKey="name" tick={t.tick} axisLine={false} tickLine={false} width={120} />
          </>
        ) : (
          <>
            <XAxis dataKey="name" tick={t.tick} axisLine={false} tickLine={false} interval={0} height={40} />
            <YAxis tick={t.tick} axisLine={false} tickLine={false} allowDecimals={false} unit={unit} />
          </>
        )}
        <Tooltip cursor={t.cursor} content={<ChartTooltip unit={unit} />} />
        <Bar
          dataKey="value"
          name={seriesName}
          fill={color}
          radius={horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]}
          maxBarSize={36}
          onClick={clickable ? clickRow(onBarClick) : undefined}
          style={{ cursor: clickable ? 'pointer' : 'default' }}
        >
          {data.map((d) => (
            <Cell key={d.id ?? d.name} fill={d.isOther ? '#9aa1ad' : color} />
          ))}
          <LabelList
            dataKey="value"
            position={horizontal ? 'right' : 'top'}
            fill={t.text}
            fontSize={12}
            formatter={(v) => (v ? `${v}${unit}` : '')}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

/**
 * Several series per category, stacked (parts of a whole) or side by side (grouped).
 * The legend underneath is clickable: it hides/shows a series.
 *   series: [{ key, name, color }]
 */
export function MultiBarChart({ data, series, stacked = true, onBarClick, height = '100%' }) {
  const t = chartTheme();
  const [hidden, setHidden] = useState(new Set());
  const toggle = (k) =>
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else if (next.size < series.length - 1) next.add(k); // always keep one series visible
      return next;
    });

  const visible = series.filter((s) => !hidden.has(s.key));
  const topKey = visible[visible.length - 1]?.key;
  const legendItems = useMemo(
    () =>
      series.map((s) => ({
        ...s,
        value: (data || []).reduce((sum, row) => sum + (Number(row[s.key]) || 0), 0),
      })),
    [series, data]
  );

  if (!data || data.length === 0) return <NoData />;
  const clickable = Boolean(onBarClick);

  return (
    <div className="flex h-full flex-col" style={{ height }}>
      <div className="min-h-0 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }} barGap={2}>
            <CartesianGrid stroke={t.grid} vertical={false} />
            <XAxis dataKey="name" tick={t.tick} axisLine={false} tickLine={false} interval={0} height={40} />
            <YAxis tick={t.tick} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip cursor={t.cursor} content={<ChartTooltip />} />
            {series.map((s) => (
              <Bar
                key={s.key}
                dataKey={s.key}
                name={s.name}
                fill={s.color}
                stackId={stacked ? 'stack' : undefined}
                hide={hidden.has(s.key)}
                stroke={t.surface}
                strokeWidth={stacked ? 2 : 0}
                radius={!stacked || s.key === topKey ? [4, 4, 0, 0] : 0}
                maxBarSize={stacked ? 44 : 26}
                onClick={clickable ? clickRow(onBarClick) : undefined}
                style={{ cursor: clickable ? 'pointer' : 'default' }}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ChartLegend items={legendItems} hidden={hidden} onToggle={toggle} className="mt-3" />
    </div>
  );
}

/** Count per year as a soft area with a line and dots. */
export function YearTrendChart({ data, color = SERIES[0], seriesName = 'Count' }) {
  const t = chartTheme();
  if (!data || data.length === 0) return <NoData />;
  const gradientId = `trend-${seriesName.replace(/\W/g, '')}`;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 12, right: 12, bottom: 0, left: -12 }}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.28} />
            <stop offset="100%" stopColor={color} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={t.grid} vertical={false} />
        <XAxis dataKey="year" tick={t.tick} axisLine={false} tickLine={false} />
        <YAxis tick={t.tick} axisLine={false} tickLine={false} allowDecimals={false} />
        <Tooltip
          cursor={{ stroke: t.text, strokeOpacity: 0.25, strokeDasharray: '4 4' }}
          content={<ChartTooltip />}
        />
        <Area
          type="monotone"
          dataKey="value"
          name={seriesName}
          stroke={color}
          strokeWidth={2}
          fill={`url(#${gradientId})`}
          dot={{ r: 4, fill: color, stroke: t.surface, strokeWidth: 2 }}
          activeDot={{ r: 6, fill: color, stroke: t.surface, strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

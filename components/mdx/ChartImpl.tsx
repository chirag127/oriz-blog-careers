'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export type ChartDatum = Readonly<Record<string, string | number>>;

interface ChartImplProps {
  readonly type: 'bar' | 'line';
  readonly data: readonly ChartDatum[];
  readonly x: string;
  readonly y: readonly string[];
  readonly labels: readonly string[];
}

// Colors readable on both light and dark backgrounds.
const COLORS = ['#2563eb', '#d97706', '#059669', '#db2777', '#7c3aed'];

function compact(value: unknown): string {
  if (typeof value !== 'number') return String(value);
  if (Math.abs(value) >= 1e7)
    return `${(value / 1e7).toLocaleString('en-IN', { maximumFractionDigits: 1 })} Cr`;
  if (Math.abs(value) >= 1e5)
    return `${(value / 1e5).toLocaleString('en-IN', { maximumFractionDigits: 1 })} L`;
  return value.toLocaleString('en-IN');
}

export default function ChartImpl({ type, data, x, y, labels }: ChartImplProps) {
  const rows = data as ChartDatum[];
  const common = (
    <>
      <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.15} />
      <XAxis dataKey={x} tick={{ fill: 'currentColor', fontSize: 12 }} interval={0} />
      <YAxis tickFormatter={compact} tick={{ fill: 'currentColor', fontSize: 12 }} width={64} />
      <Tooltip
        formatter={(value) => (typeof value === 'number' ? value.toLocaleString('en-IN') : String(value))}
        contentStyle={{ background: 'var(--popover)', color: 'var(--popover-foreground)', borderRadius: 8 }}
      />
      <Legend />
    </>
  );
  return (
    <ResponsiveContainer width="100%" height="100%">
      {type === 'line' ? (
        <LineChart data={rows}>
          {common}
          {y.map((key, index) => (
            <Line
              key={key}
              dataKey={key}
              name={labels[index]}
              stroke={COLORS[index % COLORS.length]}
              strokeWidth={2}
            />
          ))}
        </LineChart>
      ) : (
        <BarChart data={rows}>
          {common}
          {y.map((key, index) => (
            <Bar
              key={key}
              dataKey={key}
              name={labels[index]}
              fill={COLORS[index % COLORS.length]}
              radius={[4, 4, 0, 0]}
            />
          ))}
        </BarChart>
      )}
    </ResponsiveContainer>
  );
}

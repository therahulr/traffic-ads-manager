import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { formatNumber } from '../../utils/formatters';

const COLORS = ['#388bfd', '#3fb950', '#d29922', '#f85149', '#58a6ff', '#bc8cff'];

/**
 * Horizontal bar chart showing sessions by traffic source.
 *
 * @param {{ acquisition: Array<{source: string, sessions: number}> }} props
 */
export default function AcquisitionChart({ acquisition }) {
  // Aggregate by source (merge different mediums for the same source)
  const bySource = acquisition.reduce((acc, row) => {
    acc[row.source] = (acc[row.source] || 0) + (row.sessions || 0);
    return acc;
  }, {});

  const data = Object.entries(bySource)
    .map(([source, sessions]) => ({ source, sessions }))
    .sort((a, b) => b.sessions - a.sessions)
    .slice(0, 8);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        layout="vertical"
        data={data}
        margin={{ top: 4, right: 16, left: 20, bottom: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#21262d" horizontal={false} />
        <XAxis
          type="number"
          tick={{ fill: '#8b949e', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={formatNumber}
        />
        <YAxis
          type="category"
          dataKey="source"
          tick={{ fill: '#e6edf3', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          width={80}
        />
        <Tooltip
          contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: 6, fontSize: 12 }}
          labelStyle={{ color: '#e6edf3' }}
          formatter={(value) => [formatNumber(value), 'Sessions']}
        />
        <Bar dataKey="sessions" radius={[0, 4, 4, 0]}>
          {data.map((_, index) => (
            <Cell key={index} fill={COLORS[index % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

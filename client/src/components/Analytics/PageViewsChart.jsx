import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { formatNumber } from '../../utils/formatters';

/**
 * Area chart showing daily page views and sessions over the selected date range.
 * Expects snapshots sorted by date ascending.
 *
 * @param {{ snapshots: Array<{date: string, pageViews: number, sessions: number}> }} props
 */
export default function PageViewsChart({ snapshots }) {
  const data = snapshots.map((s) => ({
    date: new Date(s.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    'Page Views': s.pageViews,
    Sessions: s.sessions,
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="pvGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#388bfd" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#388bfd" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="sessGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#3fb950" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#3fb950" stopOpacity={0} />
          </linearGradient>
        </defs>

        <CartesianGrid strokeDasharray="3 3" stroke="#21262d" />
        <XAxis
          dataKey="date"
          tick={{ fill: '#8b949e', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fill: '#8b949e', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={formatNumber}
        />
        <Tooltip
          contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: 6, fontSize: 12 }}
          labelStyle={{ color: '#e6edf3' }}
          formatter={(value, name) => [formatNumber(value), name]}
        />
        <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
        <Area type="monotone" dataKey="Page Views" stroke="#388bfd" fill="url(#pvGrad)"   strokeWidth={2} dot={false} />
        <Area type="monotone" dataKey="Sessions"   stroke="#3fb950" fill="url(#sessGrad)" strokeWidth={2} dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

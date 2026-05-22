import { formatPercent, formatDuration } from '../../utils/formatters';

/**
 * Table listing per-page engagement metrics.
 *
 * @param {{ pages: Array<{page: string, source: string, sessions: number, pageViews: number, bounceRate: number, avgDuration: number}> }} props
 */
export default function SessionMetrics({ pages }) {
  if (!pages || pages.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-state-icon">📊</span>
        <span>No page data available for this range</span>
      </div>
    );
  }

  return (
    <div className="data-table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>Page</th>
            <th>Source</th>
            <th style={{ textAlign: 'right' }}>Sessions</th>
            <th style={{ textAlign: 'right' }}>Page Views</th>
            <th style={{ textAlign: 'right' }}>Bounce Rate</th>
            <th style={{ textAlign: 'right' }}>Avg Duration</th>
          </tr>
        </thead>
        <tbody>
          {pages.slice(0, 20).map((row, i) => (
            <tr key={i}>
              <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{row.page}</td>
              <td><span className="badge badge-info">{row.source}</span></td>
              <td style={{ textAlign: 'right' }}>{row.sessions?.toLocaleString()}</td>
              <td style={{ textAlign: 'right' }}>{row.pageViews?.toLocaleString()}</td>
              <td style={{ textAlign: 'right' }}>{formatPercent((row.bounceRate ?? 0) / 100)}</td>
              <td style={{ textAlign: 'right' }}>{formatDuration(row.avgDuration)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

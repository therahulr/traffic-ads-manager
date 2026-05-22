import MetricCard from '../components/Dashboard/MetricCard';
import PageViewsChart from '../components/Analytics/PageViewsChart';
import AcquisitionChart from '../components/Analytics/AcquisitionChart';
import SessionMetrics from '../components/Analytics/SessionMetrics';
import { useAnalytics } from '../hooks/useAnalytics';
import { formatNumber, formatPercent, formatDuration } from '../utils/formatters';

export default function Analytics() {
  const { overview, pages, acquisition, snapshots, loading, error } = useAnalytics();

  if (error) {
    return (
      <div className="error-state">
        <strong>Failed to load analytics</strong>
        <p>{error}</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner" />
        <span>Loading analytics…</span>
      </div>
    );
  }

  return (
    <div>
      <div className="metric-grid">
        <MetricCard label="Total Users"    value={formatNumber(overview?.totalUsers)}  icon="👤" />
        <MetricCard label="Sessions"       value={formatNumber(overview?.sessions)}     icon="🔄" />
        <MetricCard label="Page Views"     value={formatNumber(overview?.pageViews)}    icon="👁"  />
        <MetricCard label="Bounce Rate"    value={formatPercent((overview?.avgBounceRate ?? 0) / 100)}  icon="↩"  />
        <MetricCard label="Avg. Duration"  value={formatDuration(overview?.avgDuration)} icon="⏱" />
        <MetricCard label="New Users"      value={formatNumber(overview?.newUsers)}     icon="✨" />
      </div>

      {/* Page Views trend chart – full width */}
      <div className="chart-container" style={{ marginTop: 24, height: 280 }}>
        <h3 className="chart-title">Traffic Over Time</h3>
        <PageViewsChart snapshots={snapshots} />
      </div>

      {/* Acquisition + table side-by-side */}
      <div className="dashboard-grid" style={{ marginTop: 24 }}>
        <div className="chart-container" style={{ height: 280 }}>
          <h3 className="chart-title">Acquisition by Source</h3>
          <AcquisitionChart acquisition={acquisition} />
        </div>
        <div className="chart-container">
          <h3 className="chart-title">Top Pages</h3>
          <SessionMetrics pages={pages} />
        </div>
      </div>
    </div>
  );
}

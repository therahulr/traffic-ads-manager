import MetricCard from '../components/Dashboard/MetricCard';
import LiveUsersWidget from '../components/Dashboard/LiveUsersWidget';
import ActivePagesTable from '../components/Dashboard/ActivePagesTable';
import RecentEventsLog from '../components/Dashboard/RecentEventsLog';
import { useSocket } from '../hooks/useSocket';
import { useAnalytics } from '../hooks/useAnalytics';
import { formatNumber, formatPercent, formatDuration } from '../utils/formatters';

export default function Dashboard() {
  const { liveMetrics, isConnected } = useSocket();
  const { overview, loading, error } = useAnalytics();

  if (error) {
    return (
      <div className="error-state">
        <strong>Failed to load analytics</strong>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div>
      {/* Live widget row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 20, marginBottom: 24 }}>
        <LiveUsersWidget
          activeUsers={liveMetrics.activeUsers}
          isConnected={isConnected}
        />
        <RecentEventsLog events={liveMetrics.recentEvents} />
      </div>

      {/* Historical KPI cards */}
      {loading ? (
        <div className="loading-state">
          <div className="spinner" />
          <span>Loading dashboard…</span>
        </div>
      ) : (
        <>
          <div className="metric-grid">
            <MetricCard
              label="Total Users"
              value={formatNumber(overview?.totalUsers)}
              icon="👤"
              change={null}
            />
            <MetricCard
              label="Sessions"
              value={formatNumber(overview?.sessions)}
              icon="🔄"
            />
            <MetricCard
              label="Page Views"
              value={formatNumber(overview?.pageViews)}
              icon="👁"
            />
            <MetricCard
              label="Bounce Rate"
              value={formatPercent((overview?.avgBounceRate ?? 0) / 100)}
              icon="↩"
            />
            <MetricCard
              label="Avg. Session Duration"
              value={formatDuration(overview?.avgDuration)}
              icon="⏱"
            />
            <MetricCard
              label="New Users"
              value={formatNumber(overview?.newUsers)}
              icon="✨"
            />
          </div>

          <div style={{ marginTop: 28 }}>
            <ActivePagesTable pages={liveMetrics.activePages} />
          </div>
        </>
      )}
    </div>
  );
}

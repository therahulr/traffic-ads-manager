/**
 * Reusable KPI metric card.
 *
 * @param {{ label: string, value: string|number, icon?: string, change?: number, changeLabel?: string, accentColor?: string }} props
 */
export default function MetricCard({ label, value, icon, change, changeLabel, accentColor }) {
  const changeClass =
    change === undefined ? '' : change > 0 ? 'positive' : change < 0 ? 'negative' : 'neutral';

  const changePrefix = change > 0 ? '▲' : change < 0 ? '▼' : '';

  return (
    <div className="metric-card">
      {icon && (
        <div
          className="metric-card-icon"
          style={{ background: accentColor ? `${accentColor}20` : 'var(--primary-muted)', color: accentColor || 'var(--primary)' }}
        >
          {icon}
        </div>
      )}
      <div className="metric-card-label">{label}</div>
      <div className="metric-card-value">{value ?? '—'}</div>
      {change !== undefined && (
        <div className={`metric-card-change ${changeClass}`}>
          {changePrefix} {Math.abs(change).toFixed(1)}%{changeLabel ? ` ${changeLabel}` : ''}
        </div>
      )}
    </div>
  );
}

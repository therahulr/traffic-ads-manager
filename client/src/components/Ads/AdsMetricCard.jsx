/**
 * Reusable metric card styled for the Ads section.
 *
 * @param {{ label: string, value: string, icon?: string, accentColor?: string, subtext?: string }} props
 */
export default function AdsMetricCard({ label, value, icon, accentColor = '#388bfd', subtext }) {
  return (
    <div className="metric-card">
      {icon && (
        <div
          className="metric-card-icon"
          style={{ background: `${accentColor}20`, color: accentColor }}
        >
          {icon}
        </div>
      )}
      <div className="metric-card-label">{label}</div>
      <div className="metric-card-value">{value ?? '—'}</div>
      {subtext && <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{subtext}</div>}
    </div>
  );
}

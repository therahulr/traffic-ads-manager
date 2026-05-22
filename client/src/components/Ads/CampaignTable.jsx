import { useState } from 'react';
import { formatCurrency, formatPercent } from '../../utils/formatters';

const STATUS_BADGE = {
  active: 'badge-success',
  paused: 'badge-warning',
  ended:  'badge-neutral',
};

/**
 * Table listing all ad campaigns with inline actions (edit / delete stubs).
 *
 * @param {{ campaigns: object[], onDelete: (id: number) => void }} props
 */
export default function CampaignTable({ campaigns, onDelete }) {
  const [confirmId, setConfirmId] = useState(null);

  if (!campaigns || campaigns.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-state-icon">📣</span>
        <span>No campaigns found</span>
      </div>
    );
  }

  const handleDelete = (id) => {
    if (confirmId === id) {
      onDelete(id);
      setConfirmId(null);
    } else {
      setConfirmId(id);
    }
  };

  return (
    <div className="data-table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>Campaign</th>
            <th>Source / Medium</th>
            <th style={{ textAlign: 'right' }}>Clicks</th>
            <th style={{ textAlign: 'right' }}>Conv.</th>
            <th style={{ textAlign: 'right' }}>Cost</th>
            <th style={{ textAlign: 'right' }}>Revenue</th>
            <th style={{ textAlign: 'right' }}>ROI</th>
            <th>Status</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {campaigns.map((c) => {
            const roi = c.cost > 0 ? (((c.revenue - c.cost) / c.cost) * 100).toFixed(1) : null;
            return (
              <tr key={c.id}>
                <td style={{ fontWeight: 600 }}>{c.name}</td>
                <td>
                  <span className="badge badge-info">{c.source}</span>{' '}
                  <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>{c.medium}</span>
                </td>
                <td style={{ textAlign: 'right' }}>{c.clicks?.toLocaleString()}</td>
                <td style={{ textAlign: 'right' }}>{c.conversions?.toLocaleString()}</td>
                <td style={{ textAlign: 'right' }}>{formatCurrency(c.cost)}</td>
                <td style={{ textAlign: 'right' }}>{formatCurrency(c.revenue)}</td>
                <td
                  style={{
                    textAlign: 'right',
                    color: roi > 0 ? 'var(--success)' : roi < 0 ? 'var(--error)' : 'var(--text-muted)',
                    fontWeight: 600,
                  }}
                >
                  {roi !== null ? `${roi > 0 ? '+' : ''}${roi}%` : '—'}
                </td>
                <td>
                  <span className={`badge ${STATUS_BADGE[c.status] || 'badge-neutral'}`}>
                    {c.status}
                  </span>
                </td>
                <td>
                  <button
                    className={`btn btn-sm ${confirmId === c.id ? 'btn-danger' : 'btn-outline'}`}
                    onClick={() => handleDelete(c.id)}
                    title={confirmId === c.id ? 'Click again to confirm' : 'Delete campaign'}
                  >
                    {confirmId === c.id ? 'Confirm' : '✕'}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

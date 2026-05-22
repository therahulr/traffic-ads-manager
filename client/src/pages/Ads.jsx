import { useState } from 'react';
import AdsMetricCard from '../components/Ads/AdsMetricCard';
import CampaignTable from '../components/Ads/CampaignTable';
import ROIChart from '../components/Ads/ROIChart';
import { useCampaigns } from '../hooks/useCampaigns';
import { deleteCampaign } from '../services/adsService';
import { formatCurrency, formatNumber, formatROI } from '../utils/formatters';

export default function Ads() {
  const [statusFilter, setStatusFilter] = useState('');
  const { campaigns, metrics, loading, error, refetch } = useCampaigns({ status: statusFilter });

  const handleDelete = async (id) => {
    try {
      await deleteCampaign(id);
      refetch();
    } catch (err) {
      console.error('Failed to delete campaign:', err);
    }
  };

  if (error) {
    return (
      <div className="error-state">
        <strong>Failed to load campaigns</strong>
        <p>{error}</p>
      </div>
    );
  }

  const roi = metrics ? formatROI(metrics.totalCost, metrics.totalRevenue) : '—';
  const ctr = metrics && metrics.totalImpressions > 0
    ? `${((metrics.totalClicks / metrics.totalImpressions) * 100).toFixed(2)}%`
    : '—';
  const convRate = metrics && metrics.totalClicks > 0
    ? `${((metrics.totalConversions / metrics.totalClicks) * 100).toFixed(2)}%`
    : '—';

  return (
    <div>
      {/* KPI row */}
      <div className="metric-grid">
        <AdsMetricCard label="Total Spend"       value={formatCurrency(metrics?.totalCost)}        icon="💸" accentColor="#f85149" />
        <AdsMetricCard label="Total Revenue"     value={formatCurrency(metrics?.totalRevenue)}     icon="💰" accentColor="#3fb950" />
        <AdsMetricCard label="Overall ROI"       value={roi}                                        icon="📈" accentColor="#388bfd" />
        <AdsMetricCard label="Total Clicks"      value={formatNumber(metrics?.totalClicks)}        icon="🖱"  />
        <AdsMetricCard label="Impressions"       value={formatNumber(metrics?.totalImpressions)}   icon="👁"  />
        <AdsMetricCard label="Click-Through Rate" value={ctr}                                      icon="🎯" accentColor="#d29922" />
        <AdsMetricCard label="Conversions"       value={formatNumber(metrics?.totalConversions)}   icon="✅" accentColor="#3fb950" />
        <AdsMetricCard label="Conv. Rate"        value={convRate}                                   icon="🔁" />
      </div>

      {/* ROI chart */}
      {campaigns.length > 0 && (
        <div className="chart-container" style={{ marginTop: 24, height: 260 }}>
          <h3 className="chart-title">Cost vs Revenue by Campaign</h3>
          <ROIChart campaigns={campaigns} />
        </div>
      )}

      {/* Filter + table */}
      <div className="chart-container" style={{ marginTop: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h3 className="chart-title" style={{ margin: 0 }}>Campaigns</h3>
          <select
            className="form-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ width: 140 }}
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="ended">Ended</option>
          </select>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner" />
            <span>Loading campaigns…</span>
          </div>
        ) : (
          <CampaignTable campaigns={campaigns} onDelete={handleDelete} />
        )}
      </div>
    </div>
  );
}

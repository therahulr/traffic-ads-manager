import { useState, useEffect, useCallback } from 'react';
import * as adsService from '../services/adsService';

/**
 * Manages campaign list and aggregate metrics with refetch capability.
 *
 * @param {{ status?: string }} opts
 * @returns {{ campaigns, metrics, loading, error, refetch }}
 */
export const useCampaigns = ({ status } = {}) => {
  const [campaigns, setCampaigns] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [campaignsData, metricsData] = await Promise.all([
        adsService.listCampaigns(status),
        adsService.getMetrics(),
      ]);
      setCampaigns(campaignsData);
      setMetrics(metricsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return { campaigns, metrics, loading, error, refetch: fetchAll };
};

import { useState, useEffect } from 'react';
import { useFilter } from '../context/FilterContext';
import * as analyticsService from '../services/analyticsService';

/**
 * Fetches all analytics data for the active filter range.
 * Re-fetches automatically whenever filters change.
 *
 * @returns {{ overview, pages, acquisition, snapshots, loading, error, refetch }}
 */
export const useAnalytics = () => {
  const { filters } = useFilter();
  const [overview, setOverview] = useState(null);
  const [pages, setPages] = useState([]);
  const [acquisition, setAcquisition] = useState([]);
  const [snapshots, setSnapshots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const [overviewData, pagesData, acquisitionData, snapshotsData] = await Promise.all([
        analyticsService.getOverview(filters),
        analyticsService.getPages(filters),
        analyticsService.getAcquisition(filters),
        analyticsService.getSnapshots(filters),
      ]);
      setOverview(overviewData);
      setPages(pagesData);
      setAcquisition(acquisitionData);
      setSnapshots(snapshotsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, [filters.startDate, filters.endDate, filters.source]);

  return { overview, pages, acquisition, snapshots, loading, error, refetch: fetchAll };
};

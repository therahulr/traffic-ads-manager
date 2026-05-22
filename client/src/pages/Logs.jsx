import { useState, useEffect, useCallback } from 'react';
import SystemLogsTable from '../components/Logs/SystemLogsTable';
import { getLogs, deleteLog } from '../services/logsService';

const LIMIT = 25;

const LEVELS      = ['', 'info', 'warn', 'error'];
const CATEGORIES  = ['', 'user_activity', 'api_sync', 'system_error'];

export default function Logs() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [level, setLevel] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getLogs({ level: level || undefined, category: category || undefined, limit: LIMIT, offset });
      setLogs(result.data || []);
      setTotal(result.total || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [level, category, offset]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  // Reset to page 1 when filters change
  const handleLevelChange = (v) => { setOffset(0); setLevel(v); };
  const handleCategoryChange = (v) => { setOffset(0); setCategory(v); };

  const handleDelete = async (id) => {
    try {
      await deleteLog(id);
      fetchLogs();
    } catch (err) {
      console.error('Failed to delete log entry:', err);
    }
  };

  return (
    <div>
      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, alignItems: 'center' }}>
        <select
          className="form-control"
          value={level}
          onChange={(e) => handleLevelChange(e.target.value)}
          style={{ width: 140 }}
        >
          <option value="">All levels</option>
          {LEVELS.slice(1).map((l) => <option key={l} value={l}>{l}</option>)}
        </select>

        <select
          className="form-control"
          value={category}
          onChange={(e) => handleCategoryChange(e.target.value)}
          style={{ width: 180 }}
        >
          <option value="">All categories</option>
          {CATEGORIES.slice(1).map((c) => (
            <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>
          ))}
        </select>

        <button className="btn btn-outline" onClick={fetchLogs}>Refresh</button>
      </div>

      {error && (
        <div className="error-state" style={{ marginBottom: 16 }}>
          <strong>Error loading logs</strong>
          <p>{error}</p>
        </div>
      )}

      {loading ? (
        <div className="loading-state">
          <div className="spinner" />
          <span>Loading logs…</span>
        </div>
      ) : (
        <SystemLogsTable
          logs={logs}
          total={total}
          offset={offset}
          limit={LIMIT}
          onPageChange={setOffset}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}

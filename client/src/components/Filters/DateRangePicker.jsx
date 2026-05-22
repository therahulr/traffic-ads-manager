import { useFilter } from '../../context/FilterContext';
import { formatDate, subtractDays } from '../../utils/formatters';

const PRESETS = [
  { label: '7d',  days: 7 },
  { label: '30d', days: 30 },
  { label: '90d', days: 90 },
];

/**
 * Date range picker with preset buttons and manual date inputs.
 * Reads/writes to the global FilterContext.
 */
export default function DateRangePicker() {
  const { filters, updateFilters } = useFilter();

  const applyPreset = (days) => {
    updateFilters({
      startDate: formatDate(subtractDays(new Date(), days)),
      endDate: formatDate(new Date()),
    });
  };

  const isPresetActive = (days) => {
    const expected = formatDate(subtractDays(new Date(), days));
    return filters.startDate === expected && filters.endDate === formatDate(new Date());
  };

  return (
    <div className="date-range-picker">
      <div className="date-range-presets">
        {PRESETS.map(({ label, days }) => (
          <button
            key={label}
            className={`preset-btn${isPresetActive(days) ? ' active' : ''}`}
            onClick={() => applyPreset(days)}
          >
            {label}
          </button>
        ))}
      </div>

      <input
        type="date"
        className="form-control"
        value={filters.startDate}
        max={filters.endDate}
        onChange={(e) => updateFilters({ startDate: e.target.value })}
        style={{ width: 130 }}
      />
      <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>→</span>
      <input
        type="date"
        className="form-control"
        value={filters.endDate}
        min={filters.startDate}
        max={formatDate(new Date())}
        onChange={(e) => updateFilters({ endDate: e.target.value })}
        style={{ width: 130 }}
      />
    </div>
  );
}

import { createContext, useContext, useState, useCallback } from 'react';
import { formatDate, subtractDays } from '../utils/formatters';

const FilterContext = createContext(null);

const today = () => formatDate(new Date());
const defaultStart = () => formatDate(subtractDays(new Date(), 30));

/**
 * Provides global filter state to all pages.
 *
 * Filters: { startDate, endDate, source, campaignId }
 */
export function FilterProvider({ children }) {
  const [filters, setFilters] = useState({
    startDate: defaultStart(),
    endDate: today(),
    source: '',
    campaignId: '',
  });

  const updateFilters = useCallback((partial) => {
    setFilters((prev) => ({ ...prev, ...partial }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({
      startDate: defaultStart(),
      endDate: today(),
      source: '',
      campaignId: '',
    });
  }, []);

  return (
    <FilterContext.Provider value={{ filters, updateFilters, resetFilters }}>
      {children}
    </FilterContext.Provider>
  );
}

export const useFilter = () => {
  const ctx = useContext(FilterContext);
  if (!ctx) throw new Error('useFilter must be used inside <FilterProvider>');
  return ctx;
};

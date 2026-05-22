import { get, post } from './api';

export const getOverview = (filters) =>
  get('/analytics/overview', {
    startDate: filters.startDate,
    endDate: filters.endDate,
  }).then((r) => r.data);

export const getPages = (filters) =>
  get('/analytics/pages', {
    startDate: filters.startDate,
    endDate: filters.endDate,
    source: filters.source,
  }).then((r) => r.data);

export const getAcquisition = (filters) =>
  get('/analytics/acquisition', {
    startDate: filters.startDate,
    endDate: filters.endDate,
  }).then((r) => r.data);

export const getSnapshots = (filters) =>
  get('/analytics/snapshots', {
    startDate: filters.startDate,
    endDate: filters.endDate,
  }).then((r) => r.data);

export const syncSnapshot = (date) =>
  post('/analytics/snapshots/sync', { date }).then((r) => r.data);

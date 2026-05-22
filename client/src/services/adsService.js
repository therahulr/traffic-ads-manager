import { get, post, put, del } from './api';

export const listCampaigns = (status) =>
  get('/ads', status ? { status } : undefined).then((r) => r.data);

export const getMetrics = () =>
  get('/ads/metrics').then((r) => r.data);

export const getCampaign = (id) =>
  get(`/ads/${id}`).then((r) => r.data);

export const createCampaign = (data) =>
  post('/ads', data).then((r) => r.data);

export const updateCampaign = (id, data) =>
  put(`/ads/${id}`, data).then((r) => r.data);

export const deleteCampaign = (id) =>
  del(`/ads/${id}`).then((r) => r.data);

import { get, post, del } from './api';

export const getLogs = (params) =>
  get('/logs', params);

export const createLog = (data) =>
  post('/logs', data).then((r) => r.data);

export const deleteLog = (id) =>
  del(`/logs/${id}`).then((r) => r.data);

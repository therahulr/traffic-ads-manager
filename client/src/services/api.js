/**
 * Thin HTTP client wrapping fetch for the backend REST API.
 * All requests automatically attach the VITE_API_KEY header.
 */

const BASE_URL = import.meta.env.VITE_API_URL || '/api';

const defaultHeaders = () => ({
  'Content-Type': 'application/json',
  'x-api-key': import.meta.env.VITE_API_KEY || '',
});

const request = async (path, options = {}) => {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: { ...defaultHeaders(), ...options.headers },
  });

  if (!response.ok) {
    let errorMessage = `HTTP ${response.status}`;
    try {
      const body = await response.json();
      errorMessage = body.error || errorMessage;
    } catch {
      // ignore parse errors
    }
    throw new Error(errorMessage);
  }

  return response.json();
};

export const get = (path, params) => {
  const query = params
    ? '?' + new URLSearchParams(
        Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== null))
      )
    : '';
  return request(`${path}${query}`);
};

export const post = (path, body) =>
  request(path, { method: 'POST', body: JSON.stringify(body) });

export const put = (path, body) =>
  request(path, { method: 'PUT', body: JSON.stringify(body) });

export const del = (path) =>
  request(path, { method: 'DELETE' });

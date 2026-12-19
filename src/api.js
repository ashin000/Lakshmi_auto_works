import { validate } from './settings.js';

export async function workshopRequest({ password, data, signal } = {}) {
  const auth = password ? { Authorization: 'Bearer ' + encodeURIComponent(password) } : {};
  const response = await fetch('api/settings', {
    method: data ? 'PUT' : password ? 'POST' : 'GET',
    headers: data ? { ...auth, 'Content-Type': 'application/json' } : auth,
    body: data ? JSON.stringify(data) : undefined,
    cache: 'no-store',
    redirect: 'error',
    signal: signal || AbortSignal.timeout(12000)
  });
  const result = await response.json();
  if (!response.ok) throw Error(result.error || 'Could not reach the workshop server.');
  return { ...result, settings: validate(result.settings) };
}

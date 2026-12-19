import { defaults, validate } from '../src/settings.js';

function reply(data, status = 200) {
  return Response.json(data, {
    status, headers: { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' }
  });
}

const encoder = new TextEncoder();
const digest = text => crypto.subtle.digest('SHA-256', encoder.encode(text));

async function readBody(request) {
  const reader = request.body?.getReader();
  if (!reader) throw Error('Missing request.');
  const chunks = [];
  let bytes = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > 24576) {
      await reader.cancel();
      throw Error('Request too large.');
    }
    chunks.push(value);
  }
  return JSON.parse(await new Blob(chunks).text());
}

export async function settingsAPI(request, { store, secret, equal }) {
  const { method, headers } = request;
  const configured = !!store && !!secret && secret.trim().length >= 16;
  try {
    if (method === 'GET') {
      const snapshot = store ? await store.get() : { revision: 0, settings: validate(defaults) };
      return reply({ ...snapshot, configured });
    }
    if (!['POST', 'PUT'].includes(method)) return reply({ error: 'Unsupported method.' }, 405);
    if (!configured) return reply({ error: 'Publishing has not been configured on this server.' }, 503);
    const origin = headers.get('origin');
    if ((origin && origin !== new URL(request.url).origin) || headers.get('sec-fetch-site') === 'cross-site') {
      return reply({ error: 'Open the admin page on the workshop site.' }, 403);
    }
    const supplied = headers.get('authorization') || '';
    const expected = 'Bearer ' + encodeURIComponent(secret);
    if (!supplied || !equal(await digest(supplied), await digest(expected))) {
      return reply({ error: 'Incorrect admin password.' }, 401);
    }
    if (method === 'POST') return reply(await store.get());
    if (headers.get('content-type')?.split(';')[0] !== 'application/json') {
      return reply({ error: 'Send JSON settings.' }, 415);
    }
    let payload;
    try { payload = await readBody(request); }
    catch { return reply({ error: 'Invalid or oversized request.' }, 400); }
    const version = payload?.revision;
    if (!Number.isSafeInteger(version) || version < 0) return reply({ error: 'Invalid revision.' }, 400);
    let settings;
    try { settings = validate(payload.settings); }
    catch (err) { return reply({ error: err.message }, 400); }
    if (!await store.put(version, settings)) {
      return reply({ error: 'Someone else saved changes. Reload the page to review the latest settings.' }, 409);
    }
    return reply({ revision: version + 1, settings });
  } catch {
    return reply({ error: 'Cannot reach workshop storage. Please try again.' }, 503);
  }
}

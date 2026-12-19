import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { timingSafeEqual, randomUUID } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { defaults, directions, hours, interval, message, number, schema, validate, whatsapp } from '../src/settings.js';
import { localStore } from '../server/local.js';
import { settingsAPI } from '../server/api.js';

const pages = ['index', 'services', 'workshop', 'contact', 'admin'];
const read = path => readFileSync(join('dist', path), 'utf8');
const page = name => read(name + '.html');
const settings = validate(defaults);

test('four pre-rendered routes, separate admin, local assets and internal links', () => {
  const titles = new Set();
  for (const key of pages) {
    const html = page(key);
    titles.add(html.match(/<title>([^<]+)<\/title>/)[1]);
    if (key !== 'admin') {
      assert.equal((html.match(/<h1\b/g) || []).length, 1);
      for (const other of ['./', ...pages.slice(1)]) assert.ok(html.includes('href="' + other + '"'));
      assert.ok(!html.includes('js/admin-'));
    } else {
      assert.match(html, /noindex/);
      assert.ok(!html.includes('js/client-'));
    }
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
    assert.equal(ids.length, new Set(ids).size);
    for (const [, raw] of html.matchAll(/(?:href|src|srcSet)="([^"]+)"/gi)) {
      const url = new URL(raw, 'https://site.test/' + (key === 'index' ? '' : key));
      if (url.origin !== 'https://site.test') continue;
      const name = url.pathname.slice(1) || 'index';
      const path = pages.includes(name) ? name + '.html' : name;
      assert.ok(existsSync(join('dist', path)), raw);
      if (url.hash) assert.ok(read(path).includes('id="' + url.hash.slice(1) + '"'), raw);
    }
  }
  assert.equal(titles.size, pages.length);
  for (const path of readdirSync('dist/css')) {
    for (const [, raw] of read('css/' + path).matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
      assert.ok(existsSync(join('dist/css', raw)), raw);
    }
  }
  assert.deepEqual(JSON.parse(read('_routes.json')).include, ['/api/settings']);
});

test('homepage loads only one responsive photograph and links the configured phone', () => {
  const html = page('index');
  assert.match(html, /headlamp-mobile.webp/);
  assert.doesNotMatch(html, /battery-test.webp|alternator.webp/);
  assert.ok(statSync('dist/assets/images/headlamp-mobile.webp').size < 70000);
  assert.ok(statSync('dist/assets/images/headlamp.webp').size < 100000);
  if (settings.whatsapp) assert.ok(html.includes('https://wa.me/' + number(settings.whatsapp) + '?text='));
  if (settings.whatsapp || settings.phone) assert.ok(html.includes('tel:' + (settings.phone || settings.whatsapp)));
  const scripts = readdirSync('dist/js').filter(f => /^(chunk|client)-.*\.js$/.test(f));
  const size = scripts.reduce((total, file) => total + gzipSync(read('js/' + file)).length, 0);
  assert.ok(size < 110000, 'Public JS compressed size ' + size);
});

test('every published service leads to a matching enquiry and symptom filters have results', () => {
  const html = page('services');
  const services = [...html.matchAll(/href="contact\?service=([a-z]+)#enquiry"/g)].map(m => m[1]);
  assert.deepEqual(services, settings.services);
  for (const id of services) {
    assert.ok(page('contact').includes('value="' + id + '"'));
    assert.ok(html.includes('id="' + id + '"'));
  }
  const topics = [...html.matchAll(/data-topics="([^"]+)"/g)].flatMap(match => match[1].split(' '));
  for (const [, key] of html.matchAll(/data-filter="([a-z]+)"/g)) {
    if (key !== 'all') assert.ok(topics.includes(key));
  }
});

test('IST hours match custom timings, exceptions and structured data', () => {
  const s = structuredClone(settings);
  s.hours[1] = { mode: 'open', open: '09:15', close: '20:00' };
  s.hours[0].mode = 'confirm';
  const at = iso => hours(s, new Date(iso), false).label;
  assert.match(at('2026-12-21T03:44:00Z'), /9:15/);
  assert.match(at('2026-12-21T03:45:00Z'), /^Open today/);
  assert.match(at('2026-12-21T14:30:00Z'), /Closed/);
  assert.match(at('2026-12-19T18:30:00Z'), /Sunday/);
  assert.match(interval(s.hours[0], true), /உறுதி/);
  s.hours[1].mode = 'closed';
  assert.match(at('2026-12-21T03:45:00Z'), /Closed/);
  assert.ok(!schema(s).openingHoursSpecification.some(day => day.dayOfWeek === 'Monday'));
  const metadata = JSON.parse(page('index').split('id="workshop-data">')[1].split('</script>')[0]);
  assert.deepEqual(metadata, JSON.parse(JSON.stringify(schema(settings))));
});

test('direct enquiries preserve Tamil, punctuation and optional service details', () => {
  const s = { ...settings, whatsapp: '93447 44407' };
  for (const phone of ['9344744407', '09344744407', '+91 93447-44407', '919344744407']) {
    assert.equal(number(phone), '919344744407');
  }
  assert.equal(whatsapp({ ...s, whatsapp: '' }, 'Hello'), '');
  const detail = { vehicle: ' Swift ', service: 'Starter', issue: ' A & B? #2 ' };
  assert.equal(message(s, false, { ...detail, issue: '   ' }), '');
  const text = message(s, false, detail);
  assert.match(text, /Vehicle – Swift\nService – Starter\nIssue – A & B\? #2/);
  const ta = message(s, true, { ...detail, service: '', issue: 'ஸ்டார்ட் ஆகவில்லை' });
  assert.ok(ta.includes('வணக்கம்') && ta.includes('ஸ்டார்ட் ஆகவில்லை') && !ta.includes('சேவை –'));
  for (const msg of [text, ta, message(s, false)]) {
    const url = new URL(whatsapp(s, msg));
    assert.equal(url.origin + url.pathname, 'https://wa.me/919344744407');
    assert.equal(url.searchParams.get('text'), msg);
  }
});

test('only valid public business settings are accepted', () => {
  for (const invalid of [{ phone: '123' }, { whatsapp: '12345ABC' }, { services: [] }, { pin: '1' },
    { maps: 'https://unrelated.example/maps' }, { hours: [] }, { hours: settings.hours.map(r =>
      ({ ...r, mode: 'open', open: '20:00', close: '08:00' })) }]) {
    assert.throws(() => validate({ ...settings, ...invalid }));
  }
  const s = validate({ ...settings, maps: '', name: 'A & B', street: 'Example Street', extra: 'irrelevant' });
  assert.ok(!Object.hasOwn(s, 'extra'));
  assert.match(new URL(directions(s)).searchParams.get('destination'), /A & B, Example Street/);
  assert.equal(validate({ ...s, maps: 'https://maps.app.goo.gl/example' }).maps, 'https://maps.app.goo.gl/example');
});

function api() {
  const store = localStore(':memory:');
  const secret = randomUUID();
  const make = (method, payload, password = secret, origin = 'https://example.test', options = {}) => {
    const request = new Request('https://example.test/api/settings', {
      method, headers: { origin, 'content-type': 'application/json', authorization: 'Bearer ' + password },
      body: payload && JSON.stringify(payload)
    });
    return settingsAPI(request, { store, secret, equal: timingSafeEqual, ...options });
  };
  return { make, secret };
}

test('sign-in and saving require a configured database and a server-side password', async () => {
  const { make, secret } = api();
  assert.equal((await make('POST', null, 'incorrect')).status, 401);
  assert.equal((await make('PUT', {}, '')).status, 401);
  assert.equal((await make('PUT', {}, secret, 'https://different.example')).status, 403);
  assert.equal((await make('POST', null, secret, undefined, { secret: '' })).status, 503);
  assert.equal((await make('PUT', {}, secret, undefined, { store: null })).status, 503);
  assert.equal((await make('POST')).status, 200);
  assert.equal((await make('PUT', { revision: 0, settings: { ...settings, phone: 'wrong' } })).status, 400);
  assert.equal((await make('PUT', { revision: 0, settings, padding: 'a'.repeat(25000) })).status, 400);
  const response = await make('GET', null, '');
  assert.match(response.headers.get('cache-control'), /no-store/);
  assert.ok(!(await response.text()).includes(secret));
});

test('settings are shared across clients, and concurrent edits cannot silently overwrite changes', async () => {
  const { make } = api();
  const data = { revision: 0, settings: { ...settings, phone: '+1 202 555 0105', street: 'Test road' } };
  assert.equal((await make('PUT', data)).status, 200);
  assert.equal((await make('PUT', data)).status, 409);
  const publicData = await (await make('GET', null, '')).json();
  assert.equal(publicData.settings.phone, '+12025550105');
  assert.equal(publicData.settings.street, 'Test road');
  assert.equal(publicData.revision, 1);
  const writes = await Promise.all([make('PUT', publicData), make('PUT', publicData)]);
  assert.deepEqual(writes.map(r => r.status).sort(), [200, 409]);
  assert.equal((await (await make('GET')).json()).revision, 2);
});

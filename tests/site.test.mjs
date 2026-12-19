import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import Workshop from '../js/workshop.js';

const base = new URL('../', import.meta.url);
const site = new URL('dist/', base);
const pages = ['index.html', 'services.html', 'workshop.html', 'contact.html'];
const read = file => readFileSync(new URL(file, site), 'utf8');

test('the production build includes every page and every referenced resource', () => {
  execFileSync(process.execPath, [fileURLToPath(new URL('scripts/build.mjs', base))]);
  assert.deepEqual(readdirSync(site).filter(f => f.endsWith('.html')).sort(), [...pages].sort());
  const titles = new Set();
  for (const page of pages) {
    const html = read(page);
    titles.add(html.match(/<title>([^<]+)<\/title>/)[1]);
    assert.equal((html.match(/<h1\b/g) || []).length, 1);
    assert.ok(html.includes('data-ta='));
    for (const to of pages) assert.ok(html.includes('href="' + to + '"'));
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(match => match[1]);
    assert.equal(ids.length, new Set(ids).size, page + ' has duplicate IDs');
    for (const [, raw] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (raw.startsWith('https://')) continue;
      const url = new URL(raw, new URL(page, site));
      assert.ok(url.href.startsWith(site.href) && existsSync(url), page + ' references ' + raw);
      if (url.hash) assert.ok(readFileSync(url, 'utf8').includes('id="' + url.hash.slice(1) + '"'), raw);
    }
  }
  assert.equal(titles.size, pages.length);
  for (const [, path] of read('css/site.css').matchAll(/url\("([^"]+)"\)/g)) {
    assert.ok(existsSync(new URL(path, new URL('css/site.css', site))), path);
  }
});

test('all six services lead to matching enquiry options and each filter has results', () => {
  const html = read('services.html');
  const topics = [...html.matchAll(/data-topics="([^"]+)"/g)].map(match => match[1].split(' '));
  const services = [...html.matchAll(/href="contact.html\?service=([a-z]+)#enquiry"/g)].map(match => match[1]);
  assert.equal(new Set(services).size, 6);
  for (const key of services) {
    assert.ok(read('contact.html').includes('value="' + key + '"'));
    assert.ok(html.includes('id="' + key + '"'));
  }
  for (const [, key] of html.matchAll(/data-filter="([a-z]+)"/g)) {
    if (key !== 'all') assert.ok(topics.some(list => list.includes(key)), key);
  }
});

test('workshop hours use IST, with Monday and Sunday exceptions', () => {
  const at = iso => Workshop.hours(new Date(iso), false).label;
  assert.match(at('2026-12-21T03:44:00Z'), /9:15/);
  assert.match(at('2026-12-21T03:45:00Z'), /^Open today/);
  assert.match(at('2026-12-19T03:30:00Z'), /^Open today/);
  assert.match(at('2026-12-19T14:30:00Z'), /Closed/);
  assert.match(at('2026-12-19T18:30:00Z'), /Sunday/);
  assert.match(Workshop.hours(new Date('2026-12-20T04:00:00Z'), true).label, /உறுதி/);
  const json = JSON.parse(read('index.html').split('application/ld+json">')[1].split('</script>')[0]);
  assert.equal(json.address.postalCode, '629155');
  assert.equal(json.openingHoursSpecification[0].opens, '09:15');
});

test('enquiry keeps customer text, supports Tamil and does not invent a service', () => {
  assert.equal(Workshop.makeMessage('Swift', 'Starter', '   ', false), '');
  const text = Workshop.makeMessage(' Swift ', 'Starter', ' Clicks once ', false);
  assert.match(text, /Vehicle – Swift\nService – Starter\nIssue – Clicks once/);
  const tamil = Workshop.makeMessage('Alto', '', 'ஸ்டார்ட் ஆகவில்லை', true);
  assert.ok(tamil.includes('வணக்கம்') && tamil.includes('ஸ்டார்ட் ஆகவில்லை'));
  assert.ok(!tamil.includes('சேவை –'));
});

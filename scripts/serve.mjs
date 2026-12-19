import { createServer } from 'node:http';
import { timingSafeEqual } from 'node:crypto';
import { mkdirSync, existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { settingsAPI } from '../server/api.js';
import { localStore } from '../server/local.js';

if (existsSync('.dev.vars')) process.loadEnvFile('.dev.vars');
mkdirSync('.local', { recursive: true });
const store = localStore('.local/workshop.sqlite');
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain'
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://' + req.headers.host);
    if (url.pathname === '/api/settings') {
      const request = new Request(url, {
        method: req.method, headers: req.headers,
        ...(['POST', 'PUT'].includes(req.method) ? { body: req, duplex: 'half' } : {})
      });
      const response = await settingsAPI(request, { store, secret: process.env.ADMIN_PASSWORD, equal: timingSafeEqual });
      res.writeHead(response.status, Object.fromEntries(response.headers));
      return res.end(await response.text());
    }
    let file = url.pathname.slice(1) || 'index.html';
    if (/^(admin|contact|services|workshop)$/.test(file)) file += '.html';
    if (!/^(?:[a-z]+\.html|(?:css|js|assets)\/[\w/-]+\.[a-z0-9]+)$/.test(file) || !types[extname(file)]) {
      throw Error('Invalid file');
    }
    const body = await readFile('dist/' + file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Page not found');
  }
});
server.listen(Number(process.env.PORT || 4173), '127.0.0.1', () => {
  console.log('Preview at http://127.0.0.1:' + server.address().port);
  if (!process.env.ADMIN_PASSWORD) console.log('Set ADMIN_PASSWORD in .dev.vars to enable local publishing.');
});

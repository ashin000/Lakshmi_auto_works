import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const root = process.argv[2] === 'dist' ? 'dist' : '.';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff': 'font/woff'
};

const server = createServer(async (request, response) => {
  try {
    const path = new URL(request.url, 'http://localhost').pathname;
    const file = path === '/' ? 'index.html' : path.slice(1);
    if (!/^(?:(?:index|services|workshop|contact)\.html|(?:css|js|assets)\/[a-zA-Z0-9_/-]+\.(?:css|js|webp|svg|woff))$/.test(file)) {
      throw new Error('Unknown path');
    }
    const body = await readFile(join(root, file));
    response.writeHead(200, { 'Content-Type': types[extname(file)] });
    response.end(body);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain' });
    response.end('Page not found');
  }
});
server.listen(Number(process.env.PORT || 4173), '127.0.0.1', () => {
  console.log('Preview at http://127.0.0.1:' + server.address().port);
});

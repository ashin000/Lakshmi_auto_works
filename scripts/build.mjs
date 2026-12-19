import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist');
const entries = ['index.html', 'services.html', 'workshop.html', 'contact.html', 'assets', 'css', 'js'];

rmSync(output, { recursive: true, force: true });
mkdirSync(output);
for (const entry of entries) {
  cpSync(join(root, entry), join(output, entry), { recursive: true });
}
console.log('Built Home, Services, Workshop and Contact with all local assets in dist/');

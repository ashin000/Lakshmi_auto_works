import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile, rm, cp } from 'node:fs/promises';
import { build, transform } from 'esbuild';
import sharp from 'sharp';
import { defaults, validate, schema } from '../src/settings.js';

process.env.NODE_ENV = 'production';
const settings = validate(defaults);
const output = 'dist';
await rm(output, { recursive: true, force: true });
for (const dir of ['dist/assets/fonts', 'dist/assets/images', 'dist/css', '.local']) {
  await mkdir(dir, { recursive: true });
}
await cp('assets/icons', 'dist/assets/icons', { recursive: true });
for (const [family, weight] of [['barlow-condensed',700], ['dm-sans',400], ['dm-sans',700]]) {
  const src = 'node_modules/@fontsource/' + family;
  await cp(src + '/files/' + family + '-latin-' + weight + '-normal.woff2',
    'dist/assets/fonts/' + family + '-' + weight + '.woff2');
  await cp(src + '/LICENSE', 'dist/assets/fonts/' + family + '-OFL.txt');
}

const image = file => sharp('assets/images/' + file + '.webp');
const photo = (source, name, width) => source.resize({ width, withoutEnlargement: true })
  .webp({ quality: 78, effort: 5 }).toFile('dist/assets/images/' + name + '.webp');
await Promise.all([
  photo(image('headlamp'), 'headlamp', 1600),
  photo(image('headlamp').extract({ left: 479, top: 0, width: 1410, height: 809 }), 'headlamp-mobile', 960),
  photo(image('battery-test'), 'battery-test', 900),
  photo(image('alternator'), 'alternator', 760)
]);

const common = { bundle: true, jsx: 'automatic', logLevel: 'warning' };
const bundle = await build({
  ...common, entryPoints: ['src/client.jsx', 'src/admin.jsx'], splitting: true, format: 'esm',
  minify: true, target: 'es2020', metafile: true, outdir: 'dist/js', entryNames: '[name]-[hash]',
  define: { 'process.env.NODE_ENV': '"production"' }
});
function script(entry) {
  return Object.entries(bundle.metafile.outputs).find(([, item]) => item.entryPoint === 'src/' + entry + '.jsx')[0].slice(5);
}
async function stylesheet(name) {
  const css = await readFile('css/' + name + '.css', 'utf8');
  const { code } = await transform(css, { loader: 'css', minify: true });
  const file = 'css/' + name + '-' + createHash('sha256').update(code).digest('hex').slice(0, 10) + '.css';
  await writeFile('dist/' + file, code);
  return '<link rel="stylesheet" href="' + file + '">';
}

const shared = await stylesheet('site');
const adminCSS = await stylesheet('admin');
await build({
  ...common, entryPoints: ['src/site.jsx'], platform: 'node', format: 'esm',
  packages: 'external', outfile: '.local/render.mjs'
});
const { createElement } = await import('react');
const { renderToString } = await import('react-dom/server');
const { App, title } = await import('../.local/render.mjs');
const escapeText = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
for (const page of ['index', 'services', 'workshop', 'contact', 'admin']) {
  const admin = page === 'admin';
  const name = escapeText(admin ? 'Workshop admin' : title(settings, page, false));
  const description = escapeText(settings.intro);
  const markup = admin ? '' : renderToString(createElement(App, { page, initial: settings }));
  const metadata = admin ? '<meta name="robots" content="noindex,nofollow">' :
    '<meta name="description" content="' + description + '">\n' +
    '<meta property="og:title" content="' + name + '"><meta property="og:type" content="website">\n' +
    '<meta property="og:description" content="' + description + '">\n' +
    '<script type="application/ld+json" id="workshop-data">' + JSON.stringify(schema(settings)).replaceAll('<', '\\u003c') + '</script>';
  const html = [
    '<!doctype html><html lang="en-IN"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta name="theme-color" content="#101113"><title>' + name + '</title>',
    '<link rel="icon" href="assets/icons/bolt.svg" type="image/svg+xml">',
    '<link rel="preload" href="assets/fonts/barlow-condensed-700.woff2" as="font" type="font/woff2" crossorigin>',
    shared, admin ? adminCSS : '', metadata,
    '<script type="module" src="' + script(admin ? 'admin' : 'client') + '"></script></head>',
    '<body class="' + (admin ? 'admin' : 'has-menu') + '"><div id="app" data-page="' + page + '">' + markup + '</div>',
    '<noscript>Enable JavaScript for live workshop details and enquiries.</noscript></body></html>'
  ].join('\n');
  await writeFile('dist/' + page + '.html', html);
}
// Pages routes only the settings endpoint through a Function. Photos and HTML stay static.
await writeFile('dist/_routes.json', JSON.stringify({version: 1, include: ['/api/settings'], exclude: []}));
await cp('scripts/headers.txt', 'dist/_headers');
console.log('Built React workshop pages and separate admin panel in dist/.');

// Run locally when an original workshop photo changes.
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
await mkdir('assets/optimized', {recursive: true});

const image = file => sharp('assets/images/' + file + '.webp');
const photo = (source, name, width) => source.resize({ width, withoutEnlargement: true })
  .webp({ quality: 78, effort: 5 }).toFile('assets/optimized/' + name + '.webp');
await Promise.all([
  photo(image('headlamp'), 'headlamp', 1600),
  photo(image('headlamp').extract({ left: 479, top: 0, width: 1410, height: 809 }), 'headlamp-mobile', 960),
  photo(image('battery-test'), 'battery-test', 900),
  photo(image('alternator'), 'alternator', 760)
]);

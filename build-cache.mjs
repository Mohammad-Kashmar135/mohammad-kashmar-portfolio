import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';

const paths = [
  'index.html', 'publications.html', 'publications.css', 'publications.js', 'portfolio-fonts.css', 'portfolio-utilities.css',
  'glass-rail.css', 'profile-avatar.jpg', 'load-energy.js', 'motion-control.js',
  'cache-client.js', 'portfolio-requests.js', 'assets/energy-field.bundle.mjs',
];
for (const file of (await readdir('assets/fonts')).filter(file => file.endsWith('.woff2')).sort()) {
  paths.push('assets/fonts/' + file);
}
const files = await Promise.all(paths.map(async path => ({
  path,
  hash: createHash('sha256').update(await readFile(path)).digest('hex'),
})));
const template = await readFile('sw-template.js', 'utf8');
const version = createHash('sha256').update(template).update(JSON.stringify(files)).digest('hex').slice(0, 16);
const generated = template.replace('__CACHE_VERSION__', version).replace('__CACHE_FILES__', JSON.stringify(files));
await writeFile('sw.js', generated);
console.log('Built portfolio cache ' + version + ' for ' + files.length + ' public assets.');

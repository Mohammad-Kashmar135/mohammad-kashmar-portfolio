import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const destination = process.argv[2];
if (!destination) throw new Error('Provide the Worker output directory.');
const files = {
  '/admin.html': ['admin.html', 'text/html; charset=utf-8'],
  '/portfolio-admin.js': ['portfolio-admin.js', 'text/javascript; charset=utf-8'],
  '/energy-field.mjs': ['energy-field.mjs', 'text/javascript; charset=utf-8'],
  '/portfolio-admin.css': ['portfolio-admin.css', 'text/css; charset=utf-8'],
  '/glass-rail.css': ['glass-rail.css', 'text/css; charset=utf-8']
};
const assets = {};
for (const [route, [file, type]] of Object.entries(files)) {
  assets[route] = { type, body: await readFile(new URL(file, import.meta.url), 'utf8') };
}
const portfolio = await readFile(new URL('index.html', import.meta.url), 'utf8');
const theme = portfolio.match(/<style>([\s\S]*?)<\/style>/)?.[1];
if (!theme?.includes('--glass-bg')) throw new Error('Portfolio theme is missing.');
assets['/portfolio-theme.css'] = { type: 'text/css; charset=utf-8', body: theme };
await mkdir(destination, { recursive: true });
const server = await readFile(new URL('admin-server.mjs', import.meta.url), 'utf8');
const bundled = server.replace("import { assets } from './admin-assets.mjs';", () =>
  'const assets = ' + JSON.stringify(assets) + ';');
if (bundled === server) throw new Error('Worker asset import is missing.');
await writeFile(join(destination, 'index.js'), bundled);

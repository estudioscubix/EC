// Genera dist/ec-web-v0.4.html: un solo archivo (JS, CSS, datos, imágenes y fuentes embebidos) para revisarlo
// en cualquier dispositivo sin servidor. Es un derivado del mismo código: no se edita a mano.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join, extname, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const mime = { '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const uri = (f) => `data:${mime[extname(f)]};base64,${readFileSync(f).toString('base64')}`;
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });

const js = (await build({ entryPoints: [join(root, 'src/main.js')], bundle: true, format: 'iife', minify: true, write: false, target: 'es2020' })).outputFiles[0].text;
const data = {};
for (const f of walk(join(root, 'data')).filter((f) => f.endsWith('.json'))) data[relative(join(root, 'data'), f).replace(/\.json$/, '')] = JSON.parse(readFileSync(f, 'utf8'));
const assets = {};
for (const f of walk(join(root, 'assets')).filter((f) => mime[extname(f)] && !f.includes('/fonts/') && !f.includes('/video/'))) assets[relative(root, f)] = uri(f);
let css = ['tokens', 'base', 'components', 'pages', 'journey'].map((n) => readFileSync(join(root, `src/styles/${n}.css`), 'utf8')).join('\n');
css = css.replace(/url\("\.\.\/\.\.\/(assets\/fonts\/[^"]+)"\)/g, (_, p) => `url("${uri(join(root, p))}")`);
const safe = (s) => s.replace(/<\/(script|style)/gi, '<\\/$1');
const site = data.site;
const csp = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; frame-src https://drive.google.com; object-src 'none'; base-uri 'none'; form-action 'none'";
const page = readFileSync(join(root, 'index.html'), 'utf8')
  .replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, `<meta http-equiv="Content-Security-Policy" content="${csp}">`)
  .replace(/<link rel="icon"[^>]*>/, () => `<link rel="icon" type="image/png" href="${assets['assets/brand/isotipo-ec-negro.png']}">`)
  .replace(/<link rel="(preload|stylesheet)"[^>]*>\s*/g, '')
  .replace('</head>', () => `<style>${safe(css)}</style></head>`)
  .replace(/<script type="module" src="src\/main.js"><\/script>/, () => `<script>globalThis.__EC_DATA__=${safe(JSON.stringify(data))};globalThis.__EC_ASSETS__=${safe(JSON.stringify(assets))};</script><script>${safe(js)}</script>`);
mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist/ec-web-v0.4.html'), page);
console.log(`dist/ec-web-v0.4.html · ${(page.length / 1024).toFixed(0)} KB · v${site.version}`);

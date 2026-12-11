// Pruebas de humo y seguridad de EC Web v0.4 (Playwright). Uso: npm start (otra terminal) y npm test.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');
import { readFileSync, readdirSync, statSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';

const BASE = process.env.BASE || 'http://127.0.0.1:5173/';
const OUT = new URL('./out/', import.meta.url).pathname; mkdirSync(OUT, { recursive: true });
const read = (p) => JSON.parse(readFileSync(new URL(`../data/${p}.json`, import.meta.url)));
const styles = read('motion/styles');
const routes = ['/', '/servicios', ...read('services').items.map((s) => `/servicios/${s.id}`), '/productos', ...read('products').items.map((p) => `/productos/${p.id}`),
  '/recursos', ...read('resources').categories.map((c) => `/recursos/${c.id}`), '/proyectos', '/club', ...read('club').characters.map((c) => `/club/${c.id}`),
  '/contacto', '/motion', '/motion/estilos', ...styles.fichas.map((f) => `/motion/estilos/${f.id}`), '/motion/crear'];
const viewports = { desktop: { width: 1440, height: 900 }, tablet: { width: 820, height: 1100 }, mobile: { width: 390, height: 844 } };
const fails = []; let checks = 0;
const ok = (c, m) => { checks++; if (!c) { fails.push(m); console.log('  ✗', m); } };

const browser = await chromium.launch();
const internal = new Set();
for (const [vn, vp] of Object.entries(viewports)) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  let errs = []; const external = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push(String(e)));
  page.on('requestfailed', (r) => errs.push(`requestfailed ${r.url()}`));
  page.on('request', (r) => { if (!r.url().startsWith(BASE) && !r.url().startsWith('data:')) external.push(r.url()); });
  for (const r of routes) {
    errs = [];
    await page.goto(`${BASE}#${r}`); await page.waitForSelector('main h1', { timeout: 8000 }).catch(() => {});
    await page.evaluate(async () => { document.documentElement.style.scrollBehavior = 'auto'; for (const e of document.querySelectorAll('.reveal, img[loading=lazy]')) { e.scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); });
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(500);
    await page.evaluate(async () => { for (const e of document.querySelectorAll('.reveal')) { e.scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 80)); } scrollTo(0, 0); });
    await page.waitForTimeout(900);
    const info = await page.evaluate(() => ({
      h1: document.querySelectorAll('main h1').length, over: document.documentElement.scrollWidth - innerWidth,
      broken: [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src),
      links: [...document.querySelectorAll('a[href^="#/"]')].map((a) => a.getAttribute('href')),
      hidden: [...document.querySelectorAll('.reveal')].filter((e) => getComputedStyle(e).opacity < 0.5).length,
      is404: !!document.querySelector('.nf'),
    }));
    const t = `${vn} ${r}`;
    ok(info.h1 === 1, `${t}: h1 = ${info.h1}`); ok(info.over <= 1, `${t}: overflow horizontal ${info.over}px`);
    ok(!info.broken.length, `${t}: imágenes rotas ${info.broken}`); ok(!errs.length, `${t}: errores de consola ${errs}`); ok(!info.is404, `${t}: cae en 404`);
    ok(info.hidden === 0, `${t}: ${info.hidden} elementos .reveal sin mostrar`);
    info.links.forEach((l) => internal.add(l.replace(/^#/, '')));
    if (vn === 'desktop' || r === '/' || r === '/motion/crear') await page.screenshot({ path: `${OUT}${vn}${r.replace(/\//g, '_') || '_'}.png`, fullPage: false });
  }
  ok(!external.length, `${vn}: pedidos externos ${external}`);
  await ctx.close();
}
// enlaces internos
{
  const ctx = await browser.newContext(); const page = await ctx.newPage();
  for (const l of internal) {
    const path = l.split('?')[0];
    await page.goto(`${BASE}#${path}`); await page.waitForSelector('main h1');
    ok(!(await page.$('.nf')), `enlace roto: #${l}`);
  }
  console.log(`enlaces internos verificados: ${internal.size}`);
  // 404
  await page.goto(`${BASE}#/no-existe`); ok(!!(await page.waitForSelector('.nf', { timeout: 3000 }).catch(() => null)), '404 no se muestra');
  await page.goto(`${BASE}#/servicios/%3Cimg%20src=x%20onerror=alert(1)%3E`); ok(!!(await page.waitForSelector('.nf', { timeout: 3000 }).catch(() => null)), 'id malicioso no cae en 404');
  // XSS en briefs / contacto
  let dialog = false; page.on('dialog', (d) => { dialog = true; d.dismiss(); });
  await page.goto(`${BASE}#/motion/crear?estilo=p3d-por-dentro`); await page.waitForSelector('#s-idea');
  const payload = '<img src=x onerror=alert(1)> <script>alert(2)</script>';
  await page.fill('#s-idea', payload); await page.waitForTimeout(150);
  ok(!dialog && (await page.$$('#bo img, #bo script')).length === 0, 'XSS en brief');
  ok((await page.textContent('#bo')).includes('"idea"') && (await page.textContent('#bo')).includes('onerror'), 'brief muestra la idea como texto');
  ok((await page.textContent('#bo')).includes('"conectado": false'), 'brief declara motor no conectado');
  await page.click('#b-copy'); ok(true, 'copiar brief sin romper');
  await page.fill('#s-idea', ''); await page.click('#b-copy'); ok((await page.textContent('#e-idea')).length > 0, 'validación idea vacía');
  await page.goto(`${BASE}#/contacto?tema=%3Cb%3E`); await page.waitForSelector('#cf');
  await page.fill('#c-msg', payload); await page.selectOption('#c-tema', 'otro'); await page.click('#cf button[type=submit]');
  await page.waitForSelector('#cf-text'); ok(!dialog && (await page.$$('#cf-out img, #cf-out script')).length === 0, 'XSS en contacto');
  // biblioteca: filtros y búsqueda
  await page.goto(`${BASE}#/motion/estilos`); await page.waitForSelector('#sg .card');
  const n0 = (await page.$$('#sg .card')).length; await page.fill('#sq', 'zzzxxx'); ok((await page.$$('#sg .empty')).length === 1, 'estado vacío de búsqueda');
  await page.fill('#sq', ''); await page.click('[data-k="familia"][data-v="pixel-hd"]'); const n1 = (await page.$$('#sg .card')).length; ok(n1 > 0 && n1 < n0, `filtro familia (${n1}/${n0})`);
  // reproductor: no carga Drive hasta pedirlo
  await page.goto(`${BASE}#/motion`); await page.waitForSelector('[data-play]'); await page.click('[data-play]'); ok((await page.$$('.modal iframe')).length === 0, 'iframe no carga sin permiso');
  await page.keyboard.press('Escape'); ok((await page.$$('.modal')).length === 0, 'Esc cierra el modal');
  // navegación móvil
  await ctx.close();
  const m = await browser.newContext({ viewport: viewports.mobile }); const mp = await m.newPage(); await mp.goto(BASE); await mp.waitForSelector('main h1'); await mp.click('.menu-btn'); await mp.waitForTimeout(400);
  ok(await mp.isVisible('#site-nav a[href="#/club"]'), 'menú móvil abre'); await mp.click('#site-nav a[href="#/club"]'); await mp.waitForSelector('.club-strip');
  ok(!(await mp.$('#site-nav.open')), 'menú móvil cierra al navegar');
  await m.close();
  // movimiento reducido
  const r = await browser.newContext({ reducedMotion: 'reduce' }); const rp = await r.newPage(); await rp.goto(BASE);
  await rp.waitForSelector('.station');
  ok(await rp.$eval('#journey', (j) => j.classList.contains('flat')), 'reduced-motion: home en modo lista');
  ok((await rp.$$eval('.station', (e) => e.filter((x) => x.getBoundingClientRect().width < 10).length)) === 0, 'reduced-motion: todas las estaciones visibles'); await r.close();
  // recorrido con cámara (home)
  const jc = await browser.newContext({ viewport: viewports.desktop }); const jp = await jc.newPage(); await jp.goto(BASE); await jp.waitForSelector('#journey .station');
  ok((await jp.$$('#journey .station')).length === 8, 'recorrido: 8 estaciones');
  ok((await jp.$$('main h1')).length === 1, 'recorrido: un solo h1');
  const t0 = await jp.$eval('.world', (w) => w.style.transform);
  await jp.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, innerHeight * 2.7); }); await jp.waitForTimeout(900);
  const t1 = await jp.$eval('.world', (w) => w.style.transform);
  ok(t0 !== t1, 'recorrido: el scroll mueve la cámara');
  await jp.click('[data-flat-toggle]'); await jp.waitForTimeout(300);
  ok(await jp.$eval('#journey', (j) => j.classList.contains('flat')), 'recorrido: "Ver como lista" funciona');
  await jc.close();
}
// cabeceras y secretos
if (BASE.startsWith('file:')) { await browser.close(); console.log(`\n[bundle] ${checks} comprobaciones, ${fails.length} fallas`); process.exit(fails.length ? 1 : 0); }
const res = await fetch(BASE); const csp = res.headers.get('content-security-policy') || '';
ok(csp.includes("script-src 'self'") && !csp.includes('unsafe-inline'), 'CSP estricta'); ok(res.headers.get('x-content-type-options') === 'nosniff', 'nosniff');
ok((await fetch(`${BASE}server.mjs`)).status === 404 && (await fetch(`${BASE}../package.json`)).status !== 200, 'no expone archivos del servidor');
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return f === 'node_modules' || f === 'out' ? [] : statSync(p).isDirectory() ? walk(p) : [p]; });
const pat = [/[\w.+-]+@(gmail|hotmail|outlook|yahoo)\.[a-z]+/i, /sk-[A-Za-z0-9]{20,}/, /ghp_[A-Za-z0-9]{20,}/, /AKIA[0-9A-Z]{16}/, /eyJ[A-Za-z0-9_-]{20,}\./, /BEGIN [A-Z ]*PRIVATE KEY/];
for (const p of walk(new URL('..', import.meta.url).pathname).filter((p) => ['.js', '.mjs', '.json', '.html', '.css', '.md'].includes(extname(p)) && !p.includes('/tests/'))) {
  const s = readFileSync(p, 'utf8'); pat.forEach((r) => ok(!r.test(s), `posible secreto/email en ${p}`));
}
await browser.close();
console.log(`\n${checks} comprobaciones, ${fails.length} fallas`); process.exit(fails.length ? 1 : 0);

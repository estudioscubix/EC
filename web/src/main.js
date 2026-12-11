import { load } from './lib/data.js';
import { mount, $, $$ } from './lib/html.js';
import { parseHash, matchRoute } from './lib/router.js';
import { renderHeader, bindHeader, renderFooter } from './components/layout.js';

const lazy = (path, fn = 'default') => async (ctx) => { const m = await import(path); return m[fn](ctx); };
const routes = [
  { path: '/', page: lazy('./pages/home.js') },
  { path: '/servicios', page: lazy('./pages/services.js', 'list') },
  { path: '/servicios/:id', page: lazy('./pages/services.js', 'detail') },
  { path: '/productos', page: lazy('./pages/products.js', 'list') },
  { path: '/productos/:id', page: lazy('./pages/products.js', 'detail') },
  { path: '/recursos', page: lazy('./pages/resources.js', 'index') },
  { path: '/recursos/:cat', page: lazy('./pages/resources.js', 'category') },
  { path: '/proyectos', page: lazy('./pages/projects.js') },
  { path: '/club', page: lazy('./pages/club.js', 'index') },
  { path: '/club/:id', page: lazy('./pages/club.js', 'detail') },
  { path: '/contacto', page: lazy('./pages/contact.js') },
  { path: '/motion', page: lazy('./pages/motion.js', 'hub') },
  { path: '/motion/estilos', page: lazy('./pages/motion.js', 'library') },
  { path: '/motion/estilos/:id', page: lazy('./pages/motion.js', 'styleDetail') },
  { path: '/motion/crear', page: lazy('./pages/studio.js') },
];
const notFound = lazy('./pages/notfound.js');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let io; let site; let first = true;

function reveal(root) {
  io?.disconnect();
  const els = $$('.reveal', root);
  if (reduce.matches || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach((e) => io.observe(e));
}

async function render() {
  const { path, query } = parseHash();
  const main = $('#main');
  let res = null;
  try {
    const hit = matchRoute(routes, path);
    res = hit ? await hit.route.page({ params: hit.params, query }) : null;
    if (!res) res = await notFound({ query });
  } catch (err) {
    console.error(err);
    res = { title: 'Error · Estudios Cubix', view: (await import('./lib/html.js')).html`<section class="section"><div class="wrap"><h1>No pudimos cargar esta página</h1><p class="lead">Probá recargar. Si sigue pasando, avisanos desde Contacto.</p><a class="btn btn-ghost" href="#/">Volver al inicio</a></div></section>` };
  }
  mount(main, res.view);
  document.title = res.title;
  mount($('#site-header'), renderHeader(site, path));
  bindHeader($('#site-header'));
  res.mount?.(main);
  reveal(main);
  if (!first) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
  first = false;
}

(async function boot() {
  try {
    site = await load('site');
    mount($('#site-footer'), renderFooter(site));
    await render();
    addEventListener('hashchange', render);
  } catch (err) {
    console.error(err);
    $('#main').textContent = 'No se pudo iniciar el sitio. Verificá que lo abras desde el servidor local (npm run dev).';
  }
})();

import { html, raw, $ } from '../lib/html.js';

export function renderHeader(site, path) {
  const top = '/' + (path.split('/')[1] || '');
  const activeId = top === '/' ? 'inicio' : top === '/motion' ? 'productos' : top.slice(1);
  const items = site.nav.map((n) => {
    const cur = n.id === activeId ? 'aria-current="page"' : '';
    if (n.children) {
      return html`<div class="nav-item"><a class="nav-link" href="${n.href}" ${raw(cur)}>${n.label}<i class="caret" aria-hidden="true"></i></a>
        <div class="submenu">${n.children.map((c) => html`<a href="${c.href}">${c.label}<small>${c.desc}</small></a>`)}</div></div>`;
    }
    return html`<div class="nav-item"><a class="nav-link" href="${n.href}" ${raw(cur)}>${n.label}</a></div>`;
  });
  return html`<div class="wrap nav-bar">
    <a class="brand" href="#/" aria-label="Estudios Cubix, ir al inicio"><img src="assets/brand/isotipo-ec-blanco.png" alt="" width="26" height="30"><span>Estudios Cubix</span></a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Abrir menú"><span></span></button>
    <nav class="nav" id="site-nav" aria-label="Principal">${items}<a class="btn btn-primary btn-sm nav-cta" href="#/contacto">Hablemos</a></nav></div>`;
}

export function bindHeader(root) {
  const btn = $('.menu-btn', root); const nav = $('#site-nav', root);
  const set = (open) => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); document.body.style.overflow = open ? 'hidden' : ''; };
  btn.addEventListener('click', () => set(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); btn.focus(); } });
  matchMedia('(min-width: 961px)').addEventListener('change', (m) => { if (m.matches) set(false); });
}

export function renderFooter(site) {
  const col = (title, links) => html`<div><h4>${title}</h4><ul>${links.map(([l, h]) => html`<li><a href="${h}">${l}</a></li>`)}</ul></div>`;
  return html`<div class="wrap"><div class="foot-grid">
    <div class="foot-brand"><img src="assets/brand/logotipo-estudios-cubix-blanco.png" alt="Estudios Cubix" width="180" height="35"><p class="muted small foot-note">${site.tagline}. Estrategia, diseño, tecnología e inteligencia artificial en un mismo sistema.</p></div>
    ${col('Servicios', [['CubixBrand', '#/servicios/cubixbrand'], ['Cubix Web', '#/servicios/cubix-web'], ['Cubix Agentes', '#/servicios/cubix-agentes']])}
    ${col('Explorar', [['Cubix Motion', '#/motion'], ['Semáforo Cubix', '#/productos/semaforo-cubix'], ['Recursos', '#/recursos'], ['Proyectos', '#/proyectos'], ['CubixCLUB', '#/club']])}
    ${col('Estudio', [['Contacto', '#/contacto'], ['Estado del ecosistema', '#/productos']])}
  </div><div class="foot-bottom"><span>© 2026 Estudios Cubix</span><span>EC Web v${site.version} · versión local en revisión, no publicada</span></div></div>`;
}

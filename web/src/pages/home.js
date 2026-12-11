import { html } from '../lib/html.js';
import { loadAll } from '../lib/data.js';
import { statusChip, charCard, serviceCard } from '../components/ui.js';

export default async function home() {
  const [site, st, services, products, club, styles, videos] = await loadAll('site', 'status', 'services', 'products', 'club', 'motion/styles', 'motion/videos');
  const stats = [[services.items.length, 'servicios'], [products.items.length, 'productos propios'], [styles.fichas.length, 'fichas de estilo de video'], [club.characters.length, 'personajes en CubixCLUB']];
  const pillars = [
    ['01', 'Servicios', 'Branding estratégico, web a medida y agentes conversacionales.', '#/servicios'],
    ['02', 'Productos', 'Herramientas propias, con su estado real a la vista.', '#/productos'],
    ['03', 'Recursos', 'Material gratuito, empezando por Motion.', '#/recursos'],
    ['04', 'Proyectos', 'Casos de estudio, publicados con autorización.', '#/proyectos'],
    ['05', 'CubixCLUB', 'El universo narrativo que explica cómo piensa el estudio.', '#/club'],
  ];
  const view = html`
  <section class="hero"><div class="wrap">
    <p class="eyebrow">Estudios Cubix</p>
    <h1>Un ecosistema <em>creativo</em> y tecnológico.</h1>
    <p class="hero-sub">Servicios profesionales, productos propios, herramientas y recursos que comparten una misma forma de trabajar: entender antes de crear y construir sistemas, no piezas aisladas.</p>
    <div class="btn-row"><a class="btn btn-primary arrow" href="#/servicios">Ver servicios </a><a class="btn btn-ghost" href="#/motion">Explorar Cubix Motion</a></div>
    <div class="stat-row">${stats.map(([n, l]) => html`<div class="stat"><b>${n}</b><span>${l}</span></div>`)}</div>
    <div class="orbit" aria-hidden="true"><div class="ring"><span class="sat" data-c="#9B1D20"></span></div><div class="core"><img src="assets/brand/isotipo-ec-blanco.png" alt="" width="60" height="70"></div></div>
  </div></section>

  <section class="section"><div class="wrap">
    <div class="section-head"><div><p class="eyebrow">Cómo está organizado</p><h2>Cinco puertas, un mismo sistema.</h2></div></div>
    <div class="pillars">${pillars.map(([n, t, d, h]) => html`<a class="pillar reveal" href="${h}"><span class="num">${n}</span><h3>${t}</h3><p>${d}</p></a>`)}</div>
  </div></section>

  <section class="section"><div class="wrap">
    <div class="section-head"><div><p class="eyebrow">Servicios</p><h2>Trabajamos con un método, no con un menú.</h2></div><a class="btn btn-ghost" href="#/servicios">Todos los servicios</a></div>
    <div class="grid grid-3">${services.items.map((s) => serviceCard(s, st))}</div>
  </div></section>

  <section class="section motion-hero"><div class="wrap">
    <div class="detail-grid">
      <div><p class="eyebrow">Producto · Cubix Motion</p><h2>Videos que enseñan algo, con estilos propios.</h2>
        <p class="lead">Cada estilo es un lenguaje visual dibujado con código. Explorá la biblioteca, mirá producciones reales y armá el brief de tu próximo video.</p>
        <p>${statusChip('en-desarrollo', st)} <span class="muted small">&nbsp;Hoy produce videos para el estudio. La venta todavía no está habilitada.</span></p>
        <div class="btn-row"><a class="btn btn-primary arrow" href="#/motion">Entrar a Cubix Motion </a><a class="btn btn-ghost" href="#/motion/crear">Armar un brief</a></div></div>
      <figure class="frames reveal"><img src="assets/motion/cuadros-como-funciona.png" alt="Seis cuadros de un video en estilo Pixel HD que explica por qué limpia el jabón: capítulos numerados, un contador y el paso del objeto al detalle microscópico." width="2430" height="720" loading="lazy" decoding="async"><figcaption>Cuadros reales del estilo «Cómo funciona» (Pixel HD), de la hoja de cuadros archivada del estudio.</figcaption></figure>
    </div>
  </div></section>

  <section class="section"><div class="wrap">
    <div class="section-head"><div><p class="eyebrow">Productos y herramientas</p><h2>Lo que existe hoy, con su estado real.</h2></div><a class="btn btn-ghost" href="#/productos">Ver catálogo</a></div>
    <div class="grid grid-2">${products.items.map((p) => html`<a class="card reveal" href="#/productos/${p.id}" data-c="${p.color}"><div class="card-top"><span class="unit">${p.unit}</span>${statusChip(p.status, st)}</div><h3>${p.name}</h3><p>${p.short}</p><p class="small">${p.statusNote}</p></a>`)}</div>
  </div></section>

  <section class="section"><div class="wrap">
    <div class="section-head"><div><p class="eyebrow">CubixCLUB</p><h2>Seis personajes, una sola inteligencia.</h2></div><a class="btn btn-ghost" href="#/club">Conocer el universo</a></div>
    <div class="club-strip">${club.characters.map(charCard)}</div>
    <p class="muted small" >${club.disclaimer}</p>
  </div></section>`;
  return { title: 'Estudios Cubix · Ecosistema creativo y tecnológico', view };
}

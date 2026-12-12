import { html } from '../lib/html.js';
import { loadAll } from '../lib/data.js';
import { statusChip, poster } from '../components/ui.js';
import { initJourney } from '../lib/camera.js';

const img = (n) => `assets/club/web/${n}.webp`;
/** Personaje que se asoma por detrás de una tarjeta. Decorativo: la presentación de cada uno vive en CubixCLUB. */
const peek = (n, cls, depth = 1.18) => html`<span class="peek ${cls}" data-depth="${depth}" aria-hidden="true"><img src="${img(n)}" alt="" width="900" height="900" decoding="async"></span>`;
/** Personaje que visita desde el borde de la pantalla mientras la cámara pasa. */
const visitor = (n, cls, a, b) => html`<span class="visitor ${cls}" data-in="${a}" data-out="${b}" aria-hidden="true"><img src="${img(n)}" alt="" width="900" height="900" decoding="async"></span>`;

/** Texto del CTA sobre el color de unidad: el de mayor contraste (blanco o tinta). */
const lum = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const inkOn = (hex) => ((1.05) / (lum(hex) + 0.05) >= (lum(hex) + 0.05) / (lum('#17151B') + 0.05) ? 'light' : 'dark');

export default async function home() {
  const [st, services, products, projects, mstyles, mvideos] = await loadAll('status', 'services', 'products', 'projects', 'motion/styles', 'motion/videos');
  const [brand, web, agentes] = services.items;
  const motion = products.items.find((p) => p.id === 'cubix-motion');
  const semaforo = products.items.find((p) => p.id === 'semaforo-cubix');
  const svc = (s, x, y, r, cam, character, example) => html`
    <section class="station svc" data-x="${x}" data-y="${y}" data-r="${r}" data-cam="${cam}" aria-labelledby="h-${s.id}">
      ${character}
      <div class="sc" data-c="${s.color}"><span class="tape" aria-hidden="true"></span>
        <p class="unit"><i class="dot-c" data-c="${s.color}"></i>${s.unit}</p>
        <h2 id="h-${s.id}">${s.name}</h2><p class="sc-text">${s.short}</p>
        <p class="sc-meta">${statusChip(s.status, st)}</p>
        <a class="btn btn-unit arrow" data-c="${s.color}" data-ink="${inkOn(s.color)}" href="#/servicios/${s.id}">Ver servicio </a></div>
      ${example}</section>`;

  const exBrand = html`<figure class="ex ex-brand"><div class="ex-logo"><img src="assets/brand/isologo-estudios-cubix-negro.png" alt="Isologo de Estudios Cubix" width="720" height="720" decoding="async"></div>
    <div class="ex-sw" aria-hidden="true"><i data-c="#C4362A"></i><i data-c="#17151B"></i><i data-c="#F5F4F1"></i><i data-c="#8A8892"></i><b>Aa</b></div>
    <figcaption>Ejemplo propio · la identidad de Estudios Cubix</figcaption></figure>`;
  const exWeb = html`<figure class="ex ex-web"><div class="ex-bar" aria-hidden="true"><i></i><i></i><i></i></div>
    <img src="assets/examples/web-estudios-cubix.webp" alt="Captura de esta misma web, la página de Servicios" width="900" height="602" decoding="async">
    <figcaption>Ejemplo propio · esta misma web</figcaption></figure>`;
  const exAgent = html`<figure class="ex ex-chat"><div class="bub q">¿Trabajan con marcas que ya tienen logo?</div>
    <div class="bub a">Sí. Cubix Web parte de la identidad que ya tenés. Si querés, te derivo con una persona del estudio.</div>
    <figcaption>Conversación ilustrativa · no es un caso de cliente</figcaption></figure>`;

  const famOf = (id) => mstyles.fichas.find((f) => f.id === id);
  const motionEx = ['cm-17', 'cm-15', 'cm-24'].map((id) => {
    const v = mvideos.items.find((x) => x.id === id); const f = famOf(v.ficha); const fam = mstyles.familias[f.familia];
    return html`<a href="#/motion/estilos/${f.id}" aria-label="Ver ficha del estilo: ${v.title}">${poster({ fam: fam.name, title: v.title, meta: `${v.duration} s`, p1: fam.p1, p2: fam.p2, pa: fam.pa })}</a>`;
  });

  const view = html`<div class="journey" id="journey" aria-label="Recorrido por Estudios Cubix">
    <div class="stage">
      <i class="shade shade-1" data-f="1.35" aria-hidden="true"></i><i class="shade shade-2" data-f="1.6" aria-hidden="true"></i>
      <div class="world">

        <section class="station hero" data-x="0" data-y="0" data-r="-1" data-cam="0" data-zoom="1.04" aria-labelledby="h-inicio">
          <p class="eyebrow">Estudios Cubix</p>
          <h1 id="h-inicio">Un ecosistema <em>creativo</em> y tecnológico.</h1>
          <p class="hero-sub">Branding estratégico, web a medida, agentes e IA aplicada, y productos propios que comparten una forma de trabajar: entender antes de crear.</p>
          <p class="hint scroll-hint">Scrolleá para recorrer la mesa <span aria-hidden="true">↓</span></p>
        </section>

        ${svc(brand, 1250, -330, 2, 1.5, peek('bixie', 'p-bixie'), exBrand)}
        ${svc(web, 2350, 220, -2, -1.5, peek('cloudy', 'p-cloudy'), exWeb)}
        ${svc(agentes, 1500, 1150, 1.5, 1, peek('iako', 'p-iako'), exAgent)}

        <section class="station wide" data-x="120" data-y="1480" data-r="-1.5" data-cam="-1" data-zoom="1" aria-labelledby="h-motion">
          ${peek('cubix', 'p-cubix', 1.25)}
          <div class="sc motion" data-c="${motion.color}"><span class="tape" aria-hidden="true"></span>
            <p class="unit"><i class="dot-c" data-c="${motion.color}"></i>${motion.unit} · Producto</p>
            <h2 id="h-motion">${motion.name}</h2><p class="sc-text">Videos verticales que explican una idea, con estilos visuales propios. Explorá la biblioteca y armá el brief.</p>
            <p class="sc-meta">${statusChip(motion.status, st)}</p>
            <div class="btn-row"><a class="btn btn-unit arrow" data-c="${motion.color}" data-ink="${inkOn(motion.color)}" href="#/motion">Entrar </a><a class="btn btn-soft" href="#/motion/estilos">Biblioteca de estilos</a></div></div>
          <div class="ex ex-posters" aria-label="Ejemplos de videos producidos">${motionEx}<p class="ex-cap">Videos reales producidos por el estudio · tocá uno para ver su estilo</p></div></section>

        <section class="station" data-x="-960" data-y="1050" data-r="2" data-cam="1.5" aria-labelledby="h-recursos">
          ${peek('ula', 'p-ula')}
          <div class="sc plain"><span class="tape" aria-hidden="true"></span>
            <p class="unit">Gratis</p><h2 id="h-recursos">Recursos y herramientas</h2>
            <p class="sc-text">Material del estudio para usar sin pedirnos nada, empezando por Motion. Y herramientas propias como ${semaforo.name}, hoy en piloto privado.</p>
            <div class="btn-row"><a class="btn btn-ink arrow" href="#/recursos">Ver recursos </a><a class="btn btn-soft" href="#/productos">Productos</a></div></div></section>

        <section class="station" data-x="-1380" data-y="40" data-r="-2" data-cam="-1.5" aria-labelledby="h-proyectos">
          <div class="sc plain"><span class="tape" aria-hidden="true"></span>
            <p class="unit">Proyectos</p><h2 id="h-proyectos">Casos, con permiso.</h2>
            <p class="sc-text">${projects.emptyTitle}. Mientras tanto, podés ver producciones propias en Cubix Motion.</p>
            <a class="btn btn-ink arrow" href="#/proyectos">Cómo publicamos casos </a></div></section>

        <section class="station end" data-x="-430" data-y="-720" data-r="0" data-cam="0" data-zoom="1.05" aria-labelledby="h-contacto">
          ${peek('ec', 'p-ec')}
          <p class="eyebrow">Contacto</p><h2 id="h-contacto" class="big">Hablemos.</h2>
          <p class="hero-sub">Contanos qué necesitás y armamos el siguiente paso juntos. Si querés conocer el universo detrás, pasá por el <a href="#/club">CubixCLUB</a>.</p>
          <div class="btn-row"><a class="btn btn-ink arrow" href="#/contacto">Armar mi consulta </a><a class="btn btn-soft" href="#/club">CubixCLUB</a></div>
        </section>
      </div>

      ${visitor('ec', 'v-ec', -0.4, 0.35)}

      <nav class="rail" aria-label="Estaciones del recorrido">${['Inicio', 'CubixBrand', 'Cubix Web', 'Cubix Agentes', 'Cubix Motion', 'Recursos', 'Proyectos', 'Contacto'].map((l, i) => html`<button type="button" data-go="${i}" aria-label="Ir a ${l}" title="${l}"></button>`)}</nav>
      <button type="button" class="flat-toggle" data-flat-toggle aria-pressed="false">Ver como lista</button>
    </div>
  </div>`;
  return { title: 'Estudios Cubix · Un ecosistema creativo y tecnológico', view, mount: (root) => initJourney(root.querySelector('#journey')) };
}

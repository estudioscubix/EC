import { html, mount, $, $$, norm, safeHref } from '../lib/html.js';
import { loadAll } from '../lib/data.js';
import { statusChip, poster, pageHead, crumbs } from '../components/ui.js';

const fichaOf = (styles, vid) => styles.fichas.find((f) => f.videos.includes(vid.id));
const posterOf = (styles, f, title, meta, btn, label) => {
  const fam = styles.familias[f?.familia] ?? { name: 'Cubix Motion', p1: '#16181f', p2: '#080A0F', pa: '#EEF0F4' };
  return poster({ fam: fam.name, title, meta, p1: fam.p1, p2: fam.p2, pa: fam.pa, asButton: btn, label });
};

/** Abre una vista previa de Drive solo cuando la persona lo pide (no se carga nada de Drive al entrar). */
function openPlayer(video, trigger) {
  const box = document.createElement('div');
  box.className = 'modal'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'pl-t');
  const prev = safeHref(video.preview); const open = safeHref(video.open);
  mount(box, html`<div class="modal-box"><div class="modal-head"><h3 id="pl-t">${video.title}</h3><button type="button" class="icon-btn" data-close aria-label="Cerrar">×</button></div>
    <div class="player player-placeholder" id="pl-slot"><p class="muted small">La vista previa se carga desde Google Drive y solo se ve con una cuenta que tenga acceso al archivo.</p><button type="button" class="btn btn-primary btn-sm" data-load>Cargar vista previa</button></div>
    <p class="muted small">Producción interna del estudio · pendiente de aprobación para publicación abierta.</p>
    <div class="btn-row"><a class="btn btn-ghost btn-sm" href="${open}" target="_blank" rel="noopener noreferrer">Abrir en Drive</a></div></div>`);
  const close = () => { box.remove(); document.removeEventListener('keydown', onKey); trigger?.focus(); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('[data-close]')) close(); });
  $('[data-load]', box).addEventListener('click', () => {
    const slot = $('#pl-slot', box); slot.classList.remove('player-placeholder'); slot.textContent = '';
    const f = document.createElement('iframe'); f.src = prev; f.title = `Vista previa: ${video.title}`; f.allow = 'autoplay'; f.referrerPolicy = 'no-referrer'; slot.append(f);
  });
  document.body.append(box); $('[data-close]', box).focus();
}
export function bindPlayers(root, videos) {
  $$('[data-play]', root).forEach((b) => b.addEventListener('click', () => { const v = videos.items.find((x) => x.id === b.dataset.play); if (v) openPlayer(v, b); }));
}
const playBtn = (styles, videos, v) => {
  const f = fichaOf(styles, v);
  const fam = styles.familias[f?.familia] ?? { name: 'Cubix Motion', p1: '#16181f', p2: '#080A0F', pa: '#EEF0F4' };
  const meta = v.duration ? `${v.duration} s · vertical` : 'Vertical';
  return html`<div class="vid" ><button type="button" class="poster-btn" data-play="${v.id}" aria-label="Ver vista previa: ${v.title}"><span class="poster" data-p1="${fam.p1}" data-p2="${fam.p2}" data-pa="${fam.pa}"><span class="p-fam">${fam.name}</span><span class="p-title">${v.title}</span><span class="p-meta"><span>${meta}</span><span class="p-play" aria-hidden="true"></span></span></span></button></div>`;
};

export async function hub() {
  const [styles, videos, st] = await loadAll('motion/styles', 'motion/videos', 'status');
  const view = html`${pageHead({ eyebrow: 'Producto · CubixIA', title: 'Cubix Motion', lead: 'Videos verticales que explican una idea, con estilos visuales propios dibujados con código. Explorá la biblioteca de estilos y armá el brief de tu video.', trail: [{ label: 'Inicio', href: '#/' }, { label: 'Productos', href: '#/productos' }, { label: 'Cubix Motion' }] })}
  <section class="section"><div class="wrap">
    <p>${statusChip('en-desarrollo', st)} <span class="muted small">&nbsp;Hoy produce videos para el estudio. La venta todavía no está habilitada.</span></p>
    <div class="btn-row"><a class="btn btn-primary arrow" href="#/motion/estilos">Biblioteca de estilos </a><a class="btn btn-ghost" href="#/motion/crear">Armar un brief</a></div>
  </div></section>
  <section class="section motion-hero"><div class="wrap"><div class="detail-grid"><div><p class="eyebrow">Cómo se ve un estilo</p><h2>Un recorrido en tres niveles</h2><p class="lead">El estilo Pixel HD arma cada video como un viaje de cámara: el objeto, el corte y lo microscópico. Esta hoja de cuadros es un material real del estudio.</p></div>
    <figure class="frames"><img src="assets/motion/cuadros-como-funciona.png" alt="Hoja de cuadros del estilo Pixel HD: el objeto, el corte y lo microscópico" width="2430" height="720" loading="lazy"><figcaption>Hoja de cuadros · estilo Pixel HD · Cubix Motion</figcaption></figure></div></div></section>
  <section class="section"><div class="wrap"><div class="section-head"><div><p class="eyebrow">Producciones propias</p><h2>${videos.items.length} videos en evaluación</h2></div></div>
    <div class="note info"><strong>Antes de publicar.</strong> ${videos.notice}</div>
    <p class="muted small cta-note">Las portadas son tarjetas tipográficas, no fotogramas de los videos. Al tocar una, podés cargar la vista previa desde Drive.</p>
    <div class="vid-grid" id="vg">${videos.items.map((v) => playBtn(styles, videos, v))}</div>
    <p class="muted small cta-note">${videos.excluded}</p></div></section>`;
  return { title: 'Cubix Motion · Estudios Cubix', view, mount: (r) => bindPlayers(r, videos) };
}

export async function library({ query }) {
  const [styles, st] = await loadAll('motion/styles', 'status');
  const fam = Object.entries(styles.familias);
  const estados = Object.entries(styles.estados);
  const usos = Object.entries(styles.usos);
  const view = html`${pageHead({ eyebrow: 'Cubix Motion', title: 'Biblioteca de estilos', lead: styles.notice, trail: [{ label: 'Inicio', href: '#/' }, { label: 'Cubix Motion', href: '#/motion' }, { label: 'Estilos' }] })}
  <section class="section"><div class="wrap">
    <div class="toolbar"><div class="search"><label class="visually-hidden" for="sq">Buscar estilos</label><input id="sq" type="search" placeholder="Buscar por nombre, uso o tema" autocomplete="off"></div></div>
    <div class="toolbar">
      <div class="filter-group" role="group" aria-label="Familia"><span class="label">Familia</span><button type="button" class="filter" data-k="familia" data-v="" aria-pressed="true">Todas</button>${fam.map(([id, f]) => html`<button type="button" class="filter" data-k="familia" data-v="${id}" aria-pressed="false">${f.name}</button>`)}</div>
      <div class="filter-group" role="group" aria-label="Uso"><span class="label">Uso</span><button type="button" class="filter" data-k="uso" data-v="" aria-pressed="true">Todos</button>${usos.map(([id, n]) => html`<button type="button" class="filter" data-k="uso" data-v="${id}" aria-pressed="false">${n}</button>`)}</div>
      <div class="filter-group" role="group" aria-label="Estado"><span class="label">Estado</span><button type="button" class="filter" data-k="estado" data-v="" aria-pressed="true">Todos</button>${estados.map(([id, e]) => html`<button type="button" class="filter" data-k="estado" data-v="${id}" aria-pressed="false">${e.label}</button>`)}</div>
    </div>
    <p class="result-count" id="sc" role="status"></p><div class="grid grid-3" id="sg"></div>
  </div></section>`;
  const mountFn = (root) => {
    const f = { familia: '', uso: '', estado: '', q: '' };
    const grid = $('#sg', root); const sc = $('#sc', root);
    const card = (s) => {
      const fm = styles.familias[s.familia]; const e = styles.estados[s.estado];
      return html`<a class="card style-card" href="#/motion/estilos/${s.id}">${poster({ fam: fm.name, title: s.formato, meta: s.ejemplo?.duracion ? `Ejemplo · ${s.ejemplo.duracion} s` : 'Ejemplo disponible', p1: fm.p1, p2: fm.p2, pa: fm.pa })}
        <h3>${s.formato}</h3><p>${s.paraQue}</p><div class="meta-line"><span class="chip chip-plain">${e.label}</span>${s.usos.map((u) => html`<span class="chip chip-plain">${styles.usos[u] ?? u}</span>`)}</div></a>`;
    };
    const draw = () => {
      const list = styles.fichas.filter((s) => (!f.familia || s.familia === f.familia) && (!f.uso || s.usos.includes(f.uso)) && (!f.estado || s.estado === f.estado)
        && (!f.q || norm(`${s.formato} ${s.paraQue} ${styles.familias[s.familia].name} ${s.usos.map((u) => styles.usos[u]).join(' ')} ${s.ejemplo?.titulo ?? ''}`).includes(f.q)));
      sc.textContent = `${list.length} de ${styles.fichas.length} estilos`;
      mount(grid, list.length ? html`${list.map(card)}` : html`<div class="empty"><strong>No hay estilos con esa combinación</strong>Probá quitando algún filtro.</div>`);
    };
    $$('.filter', root).forEach((b) => b.addEventListener('click', () => { f[b.dataset.k] = b.dataset.v; $$(`[data-k="${b.dataset.k}"]`, root).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); draw(); }));
    $('#sq', root).addEventListener('input', (e) => { f.q = norm(e.target.value.trim()); draw(); });
    if (query.familia && styles.familias[query.familia]) { f.familia = query.familia; $$('[data-k="familia"]', root).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.v === f.familia))); }
    draw();
  };
  return { title: 'Biblioteca de estilos · Cubix Motion', view, mount: mountFn };
}

export async function styleDetail({ params }) {
  const [styles, videos] = await loadAll('motion/styles', 'motion/videos');
  const s = styles.fichas.find((x) => x.id === params.id);
  if (!s) return null;
  const fm = styles.familias[s.familia]; const e = styles.estados[s.estado];
  const vids = s.videos.map((id) => videos.items.find((v) => v.id === id)).filter(Boolean);
  const prompt = `Hacé un video en estilo ${fm.name} · ${s.formato}, formato vertical 9:16, sobre [tema]${s.pideRubro ? ' para [rubro]' : ''}.`;
  const view = html`<div class="wrap page-head">${crumbs([{ label: 'Inicio', href: '#/' }, { label: 'Cubix Motion', href: '#/motion' }, { label: 'Estilos', href: '#/motion/estilos' }, { label: s.formato }])}
    <p class="eyebrow">${fm.name}</p><h1>${s.formato}</h1><p class="lead">${s.paraQue}</p><p><span class="chip chip-plain">${e.label}</span> <span class="muted small">&nbsp;${e.desc}</span></p></div>
  <section class="section"><div class="wrap detail-grid"><div>
    ${s.comoSeVe.length ? html`<h3>Cómo se ve</h3><ul class="checklist">${s.comoSeVe.map((x) => html`<li>${x}</li>`)}</ul>` : html`<div class="note"><strong>Sin ficha completa.</strong> Existe un video de ejemplo, pero todavía no se redactó la ficha de este estilo.</div>`}
    ${s.comoSeMueve ? html`<h3 class="h-gap">Cómo se mueve</h3><p>${s.comoSeMueve}</p>` : ''}
    ${s.cautela ? html`<div class="note cta-note"><strong>Cautela.</strong> ${s.cautela}</div>` : ''}
    <h3 class="h-gap">Base técnica</h3><p class="muted">${fm.tecnico}</p>
    <h3 class="h-gap">Pedirlo con una frase</h3><div class="prompt-box" id="pr"></div><div class="btn-row"><button type="button" class="btn btn-ghost btn-sm" id="pc">Copiar frase</button></div><p class="copy-status" id="ps" role="status"></p>
  </div><aside class="side-box"><h3>Videos de ejemplo</h3>${vids.length ? html`<div class="vid-grid vid-one">${vids.map((v) => playBtn(styles, videos, v))}</div>` : html`<p class="muted">Sin videos asociados.</p>`}
    ${s.estado === 'no-usar-en-nuevos' ? html`<p class="muted small">Este estilo es solo referencia: no se usa en videos nuevos.</p>` : html`<a class="btn btn-primary arrow" href="#/motion/crear?estilo=${s.id}">Usar este estilo </a>`}</aside></div></section>`;
  const mountFn = (root) => {
    bindPlayers(root, videos);
    $('#pr', root).textContent = prompt;
    $('#pc', root).addEventListener('click', async () => { try { await navigator.clipboard.writeText(prompt); $('#ps', root).textContent = 'Copiado.'; } catch { $('#ps', root).textContent = 'No se pudo copiar: seleccioná el texto.'; } });
  };
  return { title: `${s.formato} · Estilos · Cubix Motion`, view, mount: mountFn };
}

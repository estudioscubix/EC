import { html, norm, $, $$, mount } from '../lib/html.js';
import { loadAll } from '../lib/data.js';
import { statusChip, pageHead, crumbs } from '../components/ui.js';

export async function index() {
  const [res, st] = await loadAll('resources', 'status');
  return { title: 'Recursos · Estudios Cubix', view: html`${pageHead({ eyebrow: 'Recursos', title: 'Recursos gratuitos', lead: res.intro })}
    <section class="section"><div class="wrap"><div class="grid grid-3">${res.categories.map((c) => {
      const n = res.items.filter((i) => i.category === c.id && i.status === 'disponible').length;
      return html`<a class="card reveal" href="#/recursos/${c.id}" data-c="${c.color}"><div class="card-top"><span class="unit">Colección</span>${statusChip(c.status, st)}</div><h3>${c.name}</h3><p>${c.desc}</p><div class="card-foot"><span>${n} disponible${n === 1 ? '' : 's'}</span><span class="more arrow">Abrir </span></div></a>`;
    })}</div></div></section>` };
}

export async function category({ params }) {
  const [res, st] = await loadAll('resources', 'status');
  const cat = res.categories.find((c) => c.id === params.cat);
  if (!cat) return null;
  const items = res.items.filter((i) => i.category === cat.id);
  const kinds = [...new Set(items.map((i) => i.kind))];
  const card = (i) => html`<article class="card" data-c="${cat.color}"><div class="card-top"><span class="unit">${i.kind}</span>${statusChip(i.status, st)}</div><h3>${i.title}</h3><p>${i.solves}</p>
    <div class="card-foot"><span>${i.format}</span>${i.action ? html`<a class="btn btn-ghost btn-sm" href="${i.action.href}">${i.action.label}</a>` : html`<span class="btn btn-ghost btn-sm" aria-disabled="true">Aún no disponible</span>`}</div></article>`;
  const view = html`<div class="wrap page-head">${crumbs([{ label: 'Inicio', href: '#/' }, { label: 'Recursos', href: '#/recursos' }, { label: cat.name }])}
    <p class="eyebrow">Recursos · ${cat.name}</p><h1>${cat.name}</h1><p class="lead">${cat.desc}</p></div>
  <section class="section"><div class="wrap">
    ${items.length ? html`<div class="toolbar"><div class="search"><label class="visually-hidden" for="rq">Buscar recursos</label><input id="rq" type="search" placeholder="Buscar recursos" autocomplete="off"></div>
      <div class="filter-group" role="group" aria-label="Tipo de recurso"><span class="label">Tipo</span><button type="button" class="filter" data-kind="" aria-pressed="true">Todos</button>${kinds.map((k) => html`<button type="button" class="filter" data-kind="${k}" aria-pressed="false">${k}</button>`)}</div></div>
      <p class="result-count" id="rc" role="status"></p><div class="grid grid-2" id="rgrid"></div>`
      : html`<div class="empty"><strong>Todavía no hay recursos publicados</strong>Esta colección se abre cuando haya material real y revisado. No publicamos recursos de relleno.</div>`}
    ${cat.id === 'motion' ? html`<div class="note info cta-note"><strong>Colección en crecimiento.</strong> Motion es la primera colección de la biblioteca de recursos del estudio. Las demás se abren cuando tengan contenido propio y revisado.</div>` : ''}
  </div></section>`;
  const mountFn = (root) => {
    if (!items.length) return;
    let kind = ''; let q = '';
    const grid = $('#rgrid', root); const rc = $('#rc', root);
    const draw = () => {
      const list = items.filter((i) => (!kind || i.kind === kind) && (!q || norm(`${i.title} ${i.solves} ${i.kind}`).includes(q)));
      rc.textContent = `${list.length} recurso${list.length === 1 ? '' : 's'}`;
      mount(grid, list.length ? html`${list.map(card)}` : html`<div class="empty"><strong>Sin resultados</strong>Probá con otra búsqueda o quitá el filtro.</div>`);
    };
    $$('[data-kind]', root).forEach((b) => b.addEventListener('click', () => { kind = b.dataset.kind; $$('[data-kind]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); draw(); }));
    $('#rq', root).addEventListener('input', (e) => { q = norm(e.target.value.trim()); draw(); });
    draw();
  };
  return { title: `${cat.name} · Recursos · Estudios Cubix`, view, mount: mountFn };
}

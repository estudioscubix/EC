import { html } from '../lib/html.js';
import { loadAll } from '../lib/data.js';
import { statusChip, productCard, pageHead, checklist, crumbs } from '../components/ui.js';

export async function list() {
  const [products, st] = await loadAll('products', 'status');
  const legend = Object.entries(st).map(([k, v]) => html`<div class="legend-row">${statusChip(k, st)}<span class="muted small">${v.desc}</span></div>`);
  return { title: 'Productos · Estudios Cubix', view: html`${pageHead({ eyebrow: 'Productos', title: 'Productos propios', lead: products.intro })}
    <section class="section"><div class="wrap"><div class="grid grid-2">${products.items.map((p) => productCard(p, st))}</div>
    <p class="muted cta-note">${products.more}</p>
    <h2 class="h-gap">Cómo leer los estados</h2><div class="legend">${legend}</div></div></section>` };
}

export async function detail({ params }) {
  const [products, st] = await loadAll('products', 'status');
  const p = products.items.find((x) => x.id === params.id);
  if (!p) return null;
  const view = html`<div class="wrap page-head">${crumbs([{ label: 'Inicio', href: '#/' }, { label: 'Productos', href: '#/productos' }, { label: p.name }])}
    <p class="eyebrow">${p.unit}</p><h1>${p.name}</h1><p class="lead">${p.short}</p>
    <p>${statusChip(p.status, st)} <span class="muted small">&nbsp;${st[p.status].desc}</span></p></div>
  <section class="section"><div class="wrap detail-grid"><div>
    <p class="lead">${p.summary}</p><div class="note ${p.status === 'disponible' ? 'ok' : ''}"><strong>Estado actual.</strong> ${p.statusNote}</div>
    <h3 class="h-gap">Qué se puede hacer hoy</h3>${checklist(p.can)}
    <h3 class="h-gap">Qué todavía no</h3>${checklist(p.cannot, 'no')}
    ${p.legend ? html`<h3 class="h-gap">Cómo se leen los resultados</h3><div class="legend">${p.legend.map((l) => html`<div class="legend-row"><span class="chip chip-plain" data-c="${l.c}"><i class="dot-c" data-c="${l.c}"></i>&nbsp;${l.k}</span><span class="muted small">${l.d}</span></div>`)}</div>` : ''}
  </div><aside class="side-box" aria-label="Resumen del producto"><dl class="kv">${p.facts.map(([k, v]) => html`<dt>${k}</dt><dd>${v}</dd>`)}</dl>
    ${p.link ? html`<a class="btn btn-primary arrow" href="${p.link.href}">${p.link.label} </a>` : ''}
    ${p.cta ? html`<a class="btn btn-primary" href="#/contacto?tema=${p.cta.topic}">${p.cta.label}</a>` : ''}</aside></div></section>`;
  return { title: `${p.name} · Productos · Estudios Cubix`, view };
}

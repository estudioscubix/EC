import { html, raw, safeHref } from '../lib/html.js';

export const statusChip = (status, statusMap, label) => html`<span class="chip" data-status="${status}" title="${statusMap[status]?.desc ?? ''}">${label ?? statusMap[status]?.label ?? status}</span>`;

export const crumbs = (items) => html`<nav class="crumbs" aria-label="Migas de pan">${items.map((it, i) => html`${i ? html`<span aria-hidden="true">/</span>` : ''}${it.href ? html`<a href="${it.href}">${it.label}</a>` : html`<span aria-current="page">${it.label}</span>`}`)}</nav>`;

export const pageHead = ({ eyebrow, title, lead, trail }) => html`<div class="wrap page-head">${trail ? crumbs(trail) : ''}${eyebrow ? html`<p class="eyebrow">${eyebrow}</p>` : ''}<h1>${title}</h1>${lead ? html`<p class="lead">${lead}</p>` : ''}</div>`;

export const serviceCard = (s, st) => html`<a class="card reveal" href="#/servicios/${s.id}" data-c="${s.color}">
  <div class="card-top"><span class="unit"><i class="dot-c" data-c="${s.color}"></i>${s.unit} · ${s.character}</span>${statusChip(s.status, st)}</div>
  <h3>${s.name}</h3><p>${s.short}</p>
  <div class="card-foot"><span>${s.pricing}</span><span class="more arrow">Ver servicio </span></div></a>`;

export const productCard = (p, st) => html`<a class="card reveal" href="#/productos/${p.id}" data-c="${p.color}">
  <div class="card-top"><span class="unit"><i class="dot-c" data-c="${p.color}"></i>${p.unit}</span>${statusChip(p.status, st)}</div>
  <h3>${p.name}</h3><p>${p.short}</p><p class="small">${p.statusNote}</p>
  <div class="card-foot"><span></span><span class="more arrow">Ver ficha </span></div></a>`;

export const charCard = (c) => html`<a class="char reveal" href="#/club/${c.id}" data-c="${c.color}">
  <div class="plate"><img src="${c.image}" alt="${c.alt}" width="400" height="400" loading="lazy" decoding="async"></div>
  <div class="meta"><b>${c.name}</b><span>${c.unit}</span></div></a>`;

export const checklist = (items, cls = '') => html`<ul class="checklist ${cls}">${items.map((i) => html`<li>${i}</li>`)}</ul>`;

/** Póster tipográfico: se usa donde no hay fotograma real disponible. No simula un video. */
export const poster = ({ fam, title, meta, accent, p1, p2, pa, asButton = false, label = '' }) => {
  const inner = html`<span class="poster" data-p1="${p1}" data-p2="${p2}" data-pa="${pa}">
    <span class="p-fam">${fam}</span><span class="p-title">${title}</span>
    <span class="p-meta"><span>${meta}</span>${asButton ? html`<span class="p-play" aria-hidden="true"></span>` : ''}</span></span>`;
  return asButton ? html`<button type="button" class="poster-btn" data-play aria-label="${label}">${inner}</button>` : inner;
};

export const ext = (label, href) => html`<a class="btn btn-ghost btn-sm" href="${safeHref(href)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
export { raw };

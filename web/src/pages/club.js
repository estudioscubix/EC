import { html } from '../lib/html.js';
import { load } from '../lib/data.js';
import { pageHead, charCard, crumbs } from '../components/ui.js';

export async function index() {
  const c = await load('club');
  const view = html`${pageHead({ eyebrow: 'CubixCLUB', title: 'Seis personajes, un mismo universo.', lead: c.intro })}
  <section class="section"><div class="wrap">
    <div class="club-strip">${c.characters.map(charCard)}</div>
    <div class="note info cta-note"><strong>Importante.</strong> ${c.disclaimer}</div>
    <h2 class="h-gap">Cada personaje, una unidad</h2>
    <div class="table-wrap"><table class="map-table"><thead><tr><th scope="col">Personaje</th><th scope="col">Unidad</th><th scope="col">Inteligencia</th><th scope="col">Rasgos</th></tr></thead>
    <tbody>${c.characters.map((p) => html`<tr><th scope="row"><a href="#/club/${p.id}">${p.name}</a></th><td>${p.unit}</td><td>${p.intelligence}</td><td>${p.personality}</td></tr>`)}</tbody></table></div>
    <h2 class="h-gap">Reglas de uso</h2>
    <ul class="checklist">${c.standards.map(([t, d]) => html`<li><strong>${t}.</strong> ${d}</li>`)}</ul>
  </div></section>`;
  return { title: 'CubixCLUB · Estudios Cubix', view };
}

export async function detail({ params }) {
  const c = await load('club');
  const i = c.characters.findIndex((x) => x.id === params.id);
  if (i < 0) return null;
  const p = c.characters[i];
  const next = c.characters[(i + 1) % c.characters.length];
  const view = html`<div class="wrap page-head">${crumbs([{ label: 'Inicio', href: '#/' }, { label: 'CubixCLUB', href: '#/club' }, { label: p.name }])}</div>
  <section class="section" data-c="${p.color}"><div class="wrap"><div class="char-hero" data-c="${p.color}">
    <div class="plate" data-c="${p.color}"><img src="${p.image}" alt="${p.alt}" width="800" height="800"></div>
    <div><p class="eyebrow">${p.unit} · ${p.intelligence}</p><h1>${p.name}</h1><p class="lead">${p.essence}</p>
      <p>${p.role}</p><p class="muted">${p.personality}</p>
      <div class="palette-row">${p.palette.map(([n, hex]) => html`<span class="chip chip-plain"><i class="dot-c" data-c="${hex}"></i>&nbsp;${n} · ${hex}</span>`)}</div>
      ${p.pendingNote ? html`<div class="note cta-note"><strong>Pendiente de Dirección.</strong> ${p.pendingNote}</div>` : ''}
      <p class="cta-note muted small">${c.disclaimer}</p>
      <div class="btn-row"><a class="btn btn-ghost" href="#/club">Todo el CubixCLUB</a><a class="btn btn-ghost arrow" href="#/club/${next.id}">${next.name} </a></div>
    </div></div></div></section>`;
  return { title: `${p.name} · CubixCLUB · Estudios Cubix`, view };
}

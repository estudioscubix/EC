import { html } from '../lib/html.js';
import { loadAll } from '../lib/data.js';
import { statusChip, serviceCard, pageHead, checklist, crumbs } from '../components/ui.js';

export async function list() {
  const [services, st] = await loadAll('services', 'status');
  return { title: 'Servicios · Estudios Cubix', view: html`${pageHead({ eyebrow: 'Servicios', title: 'Servicios profesionales', lead: services.intro })}
    <section class="section"><div class="wrap"><div class="grid grid-3">${services.items.map((s) => serviceCard(s, st))}</div>
    <p class="note info small cta-note"><strong>Sobre los precios.</strong> No se publican valores en esta versión: cada servicio se define a partir de una consulta o de un diagnóstico.</p></div></section>` };
}

export async function detail({ params }) {
  const [services, st] = await loadAll('services', 'status');
  const s = services.items.find((x) => x.id === params.id);
  if (!s) return null;
  const view = html`<div class="wrap page-head">${crumbs([{ label: 'Inicio', href: '#/' }, { label: 'Servicios', href: '#/servicios' }, { label: s.name }])}
    <p class="eyebrow">${s.unit} · ${s.character}</p><h1>${s.name}</h1><p class="lead">${s.short}</p>
    <p>${statusChip(s.status, st)} <span class="muted small">&nbsp;${s.statusNote}</span></p></div>
  <section class="section" data-c="${s.color}"><div class="wrap detail-grid"><div>
    <h2>De qué se trata</h2><p class="lead">${s.summary}</p>
    ${s.phases.length ? html`<h3>Tres fases</h3><ol class="steps" data-c="${s.color}">${s.phases.map((p) => html`<li><div><b>${p.t}</b><span>${p.d}</span></div></li>`)}</ol>` : ''}
    <h3>Qué incluye</h3>${checklist(s.includes)}
    ${s.notIncludes.length ? html`<h3 class="h-gap">Qué no incluye</h3>${checklist(s.notIncludes, 'no')}` : ''}
    <h3 class="h-gap">Cómo se trabaja</h3><ol class="steps" data-c="${s.color}">${s.process.map((p) => html`<li><div><b>${p.t}</b><span>${p.d}</span></div></li>`)}</ol>
  </div>
  <aside class="side-box" aria-label="Resumen del servicio"><dl class="kv"><dt>Para quién</dt><dd>${s.forWho}</dd><dt>Unidad</dt><dd>${s.unit}</dd><dt>Inversión</dt><dd>${s.pricing}</dd><dt>Estado</dt><dd>${st[s.status].label}. ${s.statusNote}</dd></dl>
    <a class="btn btn-primary" href="#/contacto?tema=${s.cta.topic}">${s.cta.label}</a>
    <a class="btn btn-ghost" href="#/club/${s.character.toLowerCase()}">Conocer a ${s.character}</a></aside></div></section>`;
  return { title: `${s.name} · Servicios · Estudios Cubix`, view };
}

import { html } from '../lib/html.js';
import { load } from '../lib/data.js';
import { pageHead } from '../components/ui.js';

export default async function projects() {
  const p = await load('projects');
  const view = html`${pageHead({ eyebrow: 'Proyectos', title: 'Proyectos y casos de estudio', lead: p.intro })}
  <section class="section"><div class="wrap">
    ${p.items.length ? '' : html`<div class="empty"><strong>${p.emptyTitle}</strong>${p.emptyBody}</div>`}
    <h2 class="h-gap">Cómo se publica un caso</h2><ol class="steps">${p.publishSteps.map((s) => html`<li><div><b>${s.t}</b><span>${s.d}</span></div></li>`)}</ol>
    <p class="cta-note"><a class="btn btn-ghost arrow" href="${p.alt.href}">${p.alt.label} </a></p></div></section>`;
  return { title: 'Proyectos · Estudios Cubix', view };
}

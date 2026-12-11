import { html } from '../lib/html.js';
export default async function notfound() {
  return { title: 'Página no encontrada · Estudios Cubix', view: html`<section class="section"><div class="wrap nf"><p class="eyebrow">Error 404</p><h1>No encontramos esa página.</h1><p class="lead">El enlace puede estar mal escrito o la sección todavía no existe.</p><div class="btn-row"><a class="btn btn-primary" href="#/">Volver al inicio</a><a class="btn btn-ghost" href="#/servicios">Ver servicios</a></div></div></section>` };
}

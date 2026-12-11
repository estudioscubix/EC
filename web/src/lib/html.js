// Plantillas con escape automático. Todo valor interpolado se escapa salvo que sea Safe (resultado de html`` o raw()).
class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
const MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (v) => String(v).replace(/[&<>"']/g, (c) => MAP[c]);
export const raw = (s) => new Safe(String(s));
function render(v) {
  if (v == null || v === false || v === true) return '';
  if (v instanceof Safe) return v.s;
  if (Array.isArray(v)) return v.map(render).join('');
  return esc(v);
}
export function html(strings, ...vals) {
  let out = '';
  strings.forEach((s, i) => { out += s; if (i < vals.length) out += render(vals[i]); });
  return new Safe(out);
}
/** Solo enlaces internos del sitio o a la vista previa/archivo de Drive. */
export function safeHref(u) {
  const s = String(u ?? '');
  if (s.startsWith('#/') || s === '#') return s;
  if (/^https:\/\/drive\.google\.com\/(file\/d\/[\w-]+\/(view|preview)|drive\/folders\/[\w-]+)/.test(s)) return s;
  return '#/404';
}
/** Inserta HTML ya escapado y aplica variables CSS declaradas con data-* (compatible con CSP sin 'unsafe-inline'). */
export function mount(root, safe) {
  let out = safe instanceof Safe ? safe.s : esc(safe);
  const A = globalThis.__EC_ASSETS__; // build de un solo archivo: imágenes embebidas
  if (A) out = out.replace(/src="(assets\/[^"]+)"/g, (m, p) => (A[p] ? `src="${A[p]}"` : m));
  root.innerHTML = out;
  applyVars(root);
}
export function applyVars(root) {
  root.querySelectorAll('[data-c]').forEach((el) => el.style.setProperty('--c', el.dataset.c));
  root.querySelectorAll('[data-p1]').forEach((el) => {
    el.style.setProperty('--p1', el.dataset.p1); el.style.setProperty('--p2', el.dataset.p2); el.style.setProperty('--pa', el.dataset.pa);
  });
}
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
/** Normaliza para búsqueda: minúsculas y sin tildes. */
export const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

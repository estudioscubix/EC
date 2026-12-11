import { html, mount, $, $$ } from '../lib/html.js';
import { loadAll } from '../lib/data.js';
import { pageHead } from '../components/ui.js';

const KEY = 'ec-motion-brief-borrador';
const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);

export default async function studio({ query }) {
  const [styles, cfg] = await loadAll('motion/styles', 'motion/studio');
  const usable = styles.fichas.filter((s) => s.estado !== 'no-usar-en-nuevos');
  let saved = {}; try { saved = JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch { saved = {}; }
  const init = { estilo: '', formato: '9x16', duracion: 'tema', audio: 'musica-efectos', publico: 'general', rubro: '', idea: '', ...saved };
  if (usable.some((s) => s.id === query.estilo)) init.estilo = query.estilo;
  if (!usable.some((s) => s.id === init.estilo)) init.estilo = '';
  const radio = (name, items) => html`<div class="choice-grid" role="radiogroup">${items.map((o) => html`<label class="choice"><input type="radio" name="${name}" value="${o.id}" ${o.enabled === false ? 'disabled' : ''} ${init[name] === o.id ? 'checked' : ''}><span>${o.label}<small>${o.desc}</small></span></label>`)}</div>`;
  const view = html`${pageHead({ eyebrow: 'Cubix Motion', title: 'Armá el brief de tu video', lead: 'Elegí estilo, formato y sonido. Se genera un brief estructurado que podés copiar o descargar. No se envía a ningún lado ni genera el video: el motor todavía no está conectado.', trail: [{ label: 'Inicio', href: '#/' }, { label: 'Cubix Motion', href: '#/motion' }, { label: 'Crear' }] })}
  <section class="section"><div class="wrap studio"><form id="sf" novalidate>
    <fieldset class="form-step"><legend><span class="n">1</span>Estilo</legend>
      <div class="field"><label for="s-estilo">Estilo de video <span class="hint">· <a href="#/motion/estilos">ver la biblioteca</a></span></label><select id="s-estilo" name="estilo" required><option value="">Elegí un estilo</option>${usable.map((s) => html`<option value="${s.id}" ${s.id === init.estilo ? 'selected' : ''}>${styles.familias[s.familia].name} · ${s.formato}</option>`)}</select><span class="err" id="e-estilo"></span></div></fieldset>
    <fieldset class="form-step"><legend><span class="n">2</span>Formato y duración</legend>${radio('formato', cfg.outputFormats)}<div class="h-gap"></div>${radio('duracion', cfg.durations)}</fieldset>
    <fieldset class="form-step"><legend><span class="n">3</span>Audio</legend>${radio('audio', cfg.audio)}<p class="muted small" id="audio-note"></p></fieldset>
    <fieldset class="form-step"><legend><span class="n">4</span>Idea</legend>
      <div class="field"><span class="label">Público</span>${radio('publico', cfg.audiences)}</div>
      <div class="field" id="rubro-f"><label for="s-rubro">Rubro <span class="hint">· este estilo lo pide</span></label><input id="s-rubro" name="rubro" type="text" maxlength="80" value="${init.rubro}" autocomplete="off"></div>
      <div class="field"><label for="s-idea">Tema o pregunta que explica el video</label><textarea id="s-idea" name="idea" maxlength="600" required>${init.idea}</textarea><span class="err" id="e-idea"></span></div></fieldset>
  </form>
  <aside class="summary" aria-live="polite"><h2>Tu brief</h2><pre class="brief-out" id="bo"></pre><div class="btn-row"><button type="button" class="btn btn-primary btn-sm" id="b-copy">Copiar brief</button><button type="button" class="btn btn-ghost btn-sm" id="b-json">Descargar JSON</button></div><p class="copy-status" id="b-st" role="status"></p>
    <ul class="checklist">${cfg.checks.map((c) => html`<li>${c}</li>`)}</ul></aside></div></section>`;
  const mountFn = (root) => {
    const f = $('#sf', root);
    const read = () => {
      const v = Object.fromEntries(new FormData(f).entries());
      return { estilo: v.estilo || '', formato: v.formato || '9x16', duracion: v.duracion || 'tema', audio: v.audio || 'musica-efectos', publico: v.publico || 'general', rubro: clean(v.rubro, 80), idea: clean(v.idea, 600) };
    };
    const build = (v) => {
      const s = styles.fichas.find((x) => x.id === v.estilo);
      const g = (arr, id) => arr.find((o) => o.id === id);
      return {
        esquema: cfg.briefSchema, estado: 'borrador-sin-aprobar', motor: { conectado: false },
        estilo: s ? { id: s.id, familia: styles.familias[s.familia].name, formato: s.formato } : null,
        salida: g(cfg.outputFormats, v.formato)?.label, duracion: g(cfg.durations, v.duracion)?.label,
        audio: g(cfg.audio, v.audio)?.label, audioRequiereAprobacion: !!g(cfg.audio, v.audio)?.needsApproval,
        publico: g(cfg.audiences, v.publico)?.label, rubro: s?.pideRubro ? (v.rubro || null) : null, idea: v.idea || null,
        aprobacionPendiente: 'Dirección o cliente (GATE 01)',
      };
    };
    const refresh = () => {
      const v = read(); const s = styles.fichas.find((x) => x.id === v.estilo);
      $('#rubro-f', root).hidden = !s?.pideRubro;
      $('#audio-note', root).textContent = cfg.audio.find((a) => a.id === v.audio)?.needsApproval ? 'La locución requiere aprobación aparte del proveedor y del gasto.' : '';
      $('#bo', root).textContent = JSON.stringify(build(v), null, 2);
      try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch { /* sin almacenamiento: no pasa nada */ }
      return v;
    };
    f.addEventListener('input', refresh); f.addEventListener('change', refresh);
    const valid = () => {
      const v = refresh(); const e1 = v.estilo ? '' : 'Elegí un estilo.'; const e2 = v.idea.length >= 5 ? '' : 'Escribí el tema o la pregunta (mínimo 5 caracteres).';
      $('#e-estilo', root).textContent = e1; $('#e-idea', root).textContent = e2;
      f.elements.estilo.setAttribute('aria-invalid', String(!!e1)); f.elements.idea.setAttribute('aria-invalid', String(!!e2));
      if (e1 || e2) { (e1 ? f.elements.estilo : f.elements.idea).focus(); return null; }
      return v;
    };
    $('#b-copy', root).addEventListener('click', async () => { const v = valid(); if (!v) return; const t = $('#bo', root).textContent; try { await navigator.clipboard.writeText(t); $('#b-st', root).textContent = 'Brief copiado.'; } catch { $('#b-st', root).textContent = 'No se pudo copiar: seleccioná el texto.'; } });
    $('#b-json', root).addEventListener('click', () => { const v = valid(); if (!v) return; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([$('#bo', root).textContent], { type: 'application/json' })); a.download = 'brief-cubix-motion.json'; a.click(); URL.revokeObjectURL(a.href); });
    refresh();
  };
  return { title: 'Armar un brief · Cubix Motion', view, mount: mountFn };
}

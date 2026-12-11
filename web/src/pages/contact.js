import { html, $, mount } from '../lib/html.js';
import { loadAll } from '../lib/data.js';
import { pageHead } from '../components/ui.js';

const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);

export default async function contact({ query }) {
  const [site, services, products] = await loadAll('site', 'services', 'products');
  const topics = [...services.items.map((s) => [s.id, s.name]), ...products.items.map((p) => [p.id, p.name]), ['otro', 'Otro tema']];
  const pre = topics.some(([id]) => id === query.tema) ? query.tema : '';
  const view = html`${pageHead({ eyebrow: 'Contacto', title: 'Contanos qué necesitás.', lead: 'Armá tu consulta acá y copiala o descargala. Todavía no enviamos nada desde esta web.' })}
  <section class="section"><div class="wrap detail-grid"><div>
    <form id="cf" novalidate>
      <div class="field"><label for="c-tema">Sobre qué querés hablar</label><select id="c-tema" name="tema" required><option value="">Elegí un tema</option>${topics.map(([id, n]) => html`<option value="${id}" ${id === pre ? 'selected' : ''}>${n}</option>`)}</select><span class="err" id="e-tema"></span></div>
      <div class="field"><label for="c-nombre">Tu nombre o el de tu negocio</label><input id="c-nombre" name="nombre" type="text" maxlength="80" autocomplete="off"><span class="err" id="e-nombre"></span></div>
      <div class="field"><label for="c-msg">Tu mensaje <span class="hint">· qué querés lograr, plazos, lo que ya tenés</span></label><textarea id="c-msg" name="msg" maxlength="1200" required></textarea><span class="err" id="e-msg"></span></div>
      <div class="field"><label for="c-via">Cómo preferís que te respondan <span class="hint">· opcional; se incluye solo en el texto que vos copiás</span></label><input id="c-via" name="via" type="text" maxlength="120" autocomplete="off"></div>
      <button class="btn btn-primary" type="submit">Preparar mi consulta</button>
    </form>
    <div id="cf-out" class="h-gap" aria-live="polite"></div>
  </div><aside class="side-box"><h3>Canales de contacto</h3><p class="muted">${site.contact.note}</p><p class="small muted">Cuando estén confirmados los canales oficiales, este formulario va a poder enviarse. Hoy es un borrador local: nada sale de tu navegador.</p></aside></div></section>`;
  const mountFn = (root) => {
    const f = $('#cf', root);
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = Object.fromEntries(new FormData(f).entries());
      const tema = topics.find(([id]) => id === v.tema);
      const errs = { tema: tema ? '' : 'Elegí un tema.', msg: clean(v.msg, 1200).length >= 10 ? '' : 'Contanos un poco más (mínimo 10 caracteres).', nombre: '' };
      Object.entries(errs).forEach(([k, m]) => { $(`#e-${k}`, root).textContent = m; const el = f.elements[k]; if (el) el.setAttribute('aria-invalid', String(!!m)); });
      if (errs.tema || errs.msg) { (f.querySelector('[aria-invalid="true"]'))?.focus(); return; }
      const text = `Consulta para Estudios Cubix\nTema: ${tema[1]}\nNombre: ${clean(v.nombre, 80) || '(sin completar)'}\nMensaje: ${clean(v.msg, 1200)}\nRespuesta por: ${clean(v.via, 120) || '(sin completar)'}`;
      const out = $('#cf-out', root);
      mount(out, html`<h3>Tu consulta está lista</h3><pre class="brief-out" id="cf-text"></pre><div class="btn-row"><button type="button" class="btn btn-ghost btn-sm" id="cf-copy">Copiar</button><button type="button" class="btn btn-ghost btn-sm" id="cf-dl">Descargar .txt</button></div><p class="copy-status" id="cf-st" role="status"></p>`);
      $('#cf-text', out).textContent = text;
      $('#cf-copy', out).addEventListener('click', async () => { try { await navigator.clipboard.writeText(text); $('#cf-st', out).textContent = 'Copiado.'; } catch { $('#cf-st', out).textContent = 'No se pudo copiar: seleccioná el texto manualmente.'; } });
      $('#cf-dl', out).addEventListener('click', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.download = 'consulta-estudios-cubix.txt'; a.click(); URL.revokeObjectURL(a.href); });
    });
  };
  return { title: 'Contacto · Estudios Cubix', view, mount: mountFn };
}

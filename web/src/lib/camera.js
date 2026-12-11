// Recorrido de cámara sobre "la mesa": el scroll vertical mueve una cámara (traslación + zoom + leve giro)
// entre estaciones ubicadas en un lienzo grande. Solo transforms; sin dependencias.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (x) => { const t = clamp(x); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

export function initJourney(root) {
  const stage = root.querySelector('.stage');
  const world = root.querySelector('.world');
  const stations = [...root.querySelectorAll('.station')];
  const visitors = [...root.querySelectorAll('.visitor')];
  const shades = [...root.querySelectorAll('.shade')];
  const peeks = [...root.querySelectorAll('.peek[data-depth]')];
  const path = root.querySelector('.thread-path');
  const rail = [...root.querySelectorAll('[data-go]')];
  const toggle = root.querySelector('[data-flat-toggle]');
  const hint = root.querySelector('.scroll-hint');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const N = stations.length;
  let pts = []; let vw = 0; let vh = 0; let flat = reduce.matches; let raf = 0; let last = 0;
  let cam = null; let target = null; let pathLen = 0; let t = 0;
  const SEG = 0.9; // alto de scroll por tramo, en pantallas

  const setFlat = (on) => {
    flat = on; root.classList.toggle('flat', on);
    if (toggle) toggle.setAttribute('aria-pressed', String(on));
    layout();
  };

  function layout() {
    vw = stage.clientWidth; vh = stage.clientHeight;
    if (flat) { root.style.height = ''; world.style.transform = ''; stations.forEach((s) => { s.style.left = ''; s.style.top = ''; s.style.transform = ''; }); cancelAnimationFrame(raf); raf = 0; return; }
    root.style.height = `${Math.round(((N - 1) * SEG + 1) * window.innerHeight)}px`;
    pts = stations.map((s) => {
      const x = +s.dataset.x; const y = +s.dataset.y;
      s.style.left = `${x}px`; s.style.top = `${y}px`; s.style.transform = `rotate(${+s.dataset.r || 0}deg)`;
      const w = s.offsetWidth; const h = s.offsetHeight;
      const zoom = +s.dataset.zoom || 1;
      const fit = Math.min(1.3, (vw * 0.9) / w, (vh * 0.86) / h) * zoom;
      return { cx: x + w / 2, cy: y + h / 2, s: fit, r: -(+s.dataset.cam || 0) };
    });
    if (path && pts.length > 1) {
      let d = `M${pts[0].cx},${pts[0].cy}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i]; const b = pts[i + 1]; const dx = b.cx - a.cx; const dy = b.cy - a.cy;
        const k = i % 2 ? -0.28 : 0.28;
        d += ` C${a.cx + dx * 0.5 - dy * k},${a.cy + dy * 0.1 + dx * k} ${b.cx - dx * 0.5 - dy * k},${b.cy - dy * 0.1 + dx * k} ${b.cx},${b.cy}`;
      }
      path.setAttribute('d', d); pathLen = path.getTotalLength();
      path.style.strokeDasharray = `${pathLen}`;
    }
    compute(true);
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }

  function progress() {
    const r = root.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    return clamp(total > 0 ? -r.top / total : 0);
  }

  function compute(snap) {
    if (!pts.length) return;
    t = progress() * (N - 1);
    const i = Math.min(N - 2, Math.floor(t)); const u = t - i;
    const e = smooth((u - 0.16) / 0.68); // meseta al llegar y al salir de cada estación
    const a = pts[i]; const b = pts[i + 1];
    target = { x: lerp(a.cx, b.cx, e), y: lerp(a.cy, b.cy, e), s: Math.exp(lerp(Math.log(a.s), Math.log(b.s), e)), r: lerp(a.r, b.r, e) };
    if (!cam || snap) cam = { ...target };
  }

  function apply(dt) {
    const k = 1 - Math.exp(-dt * 8);
    cam.x += (target.x - cam.x) * k; cam.y += (target.y - cam.y) * k; cam.s += (target.s - cam.s) * k; cam.r += (target.r - cam.r) * k;
    world.style.transform = `translate3d(${vw / 2}px, ${vh / 2}px, 0) rotate(${cam.r}deg) scale(${cam.s}) translate3d(${-cam.x}px, ${-cam.y}px, 0)`;
    if (path) path.style.strokeDashoffset = `${pathLen * (1 - clamp((t + 0.35) / (N - 1)))}`;
    const near = Math.round(t);
    stations.forEach((s, n) => s.classList.toggle('is-active', n === near));
    rail.forEach((b) => b.setAttribute('aria-current', String(+b.dataset.go === near)));
    visitors.forEach((v) => {
      const a = +v.dataset.in; const b = +v.dataset.out; const w = 0.7;
      const vis = smooth((t - a) / w + 0.5) * (1 - smooth((t - b) / w + 0.5));
      v.style.setProperty('--v', vis.toFixed(3)); v.style.visibility = vis < 0.01 ? 'hidden' : 'visible';
    });
    peeks.forEach((p) => {
      const st = p.closest('.station'); const idx = stations.indexOf(st); const c = pts[idx]; if (!c) return;
      const d = +p.dataset.depth - 1;
      p.style.setProperty('--ox', `${(cam.x - c.cx) * -d * 0.35}px`); p.style.setProperty('--oy', `${(cam.y - c.cy) * -d * 0.35}px`);
    });
    shades.forEach((sh) => { const f = +sh.dataset.f || 1.2; sh.style.transform = `translate3d(${-cam.x * (f - 1) * cam.s}px, ${-cam.y * (f - 1) * cam.s}px, 0)`; });
    if (hint) hint.classList.toggle('gone', t > 0.12);
  }

  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    compute(false); apply(dt);
    raf = requestAnimationFrame(tick);
  }

  const goTo = (n) => {
    const top = root.getBoundingClientRect().top + window.scrollY; const total = root.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (n / (N - 1)) * total, behavior: 'auto' });
  };
  const onFocus = (e) => { if (flat) return; const s = e.target.closest?.('.station'); if (s) { const n = stations.indexOf(s); if (Math.abs(n - t) > 0.45) goTo(n); } };
  const onRail = (e) => { const b = e.target.closest('[data-go]'); if (b) goTo(+b.dataset.go); };
  const onToggle = () => setFlat(!flat);
  const onResize = () => layout();
  const onReduce = () => setFlat(reduce.matches);

  root.addEventListener('focusin', onFocus); root.addEventListener('click', onRail);
  toggle?.addEventListener('click', onToggle); window.addEventListener('resize', onResize); reduce.addEventListener('change', onReduce);
  root.classList.toggle('flat', flat); if (toggle) toggle.setAttribute('aria-pressed', String(flat));
  const ready = document.fonts?.ready ?? Promise.resolve();
  layout(); ready.then(layout);
  root.classList.add('ready');
  return () => { cancelAnimationFrame(raf); raf = 0; root.removeEventListener('focusin', onFocus); root.removeEventListener('click', onRail); window.removeEventListener('resize', onResize); reduce.removeEventListener('change', onReduce); };
}

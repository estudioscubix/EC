// Router por hash: #/ruta?x=y. Simple, estático y sin dependencias.
export function parseHash(hash = location.hash) {
  const raw = hash.replace(/^#/, '') || '/';
  const [p, q = ''] = raw.split('?');
  const path = ('/' + p.replace(/^\/+/, '')).replace(/\/+$/, '') || '/';
  return { path, query: Object.fromEntries(new URLSearchParams(q)) };
}
export function matchRoute(routes, path) {
  for (const r of routes) {
    const names = [];
    const re = new RegExp('^' + r.path.replace(/:([a-z]+)/g, (_, n) => { names.push(n); return '([a-z0-9-]+)'; }) + '$');
    const m = re.exec(path);
    if (m) return { route: r, params: Object.fromEntries(names.map((n, i) => [n, m[i + 1]])) };
  }
  return null;
}

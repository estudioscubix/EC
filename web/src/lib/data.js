// Carga de datos estructurados (data/*.json). Una sola fuente por catálogo, con caché en memoria.
const cache = new Map();
export async function load(name) {
  if (!cache.has(name)) {
    cache.set(name, fetch(`data/${name}.json`, { credentials: 'omit' }).then((r) => {
      if (!r.ok) throw new Error(`No se pudo cargar ${name} (${r.status})`);
      return r.json();
    }));
  }
  return cache.get(name);
}
export const loadAll = (...names) => Promise.all(names.map(load));

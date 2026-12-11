# EC Web v0.4 (local, no publicada)

Sitio estático sin dependencias: ES modules, router por hash y catálogos en `data/*.json`.

```
cd web
npm run dev        # http://127.0.0.1:5173
npm test           # con el servidor corriendo; requiere Playwright (ver tests/run.mjs)
```

- `src/pages/` páginas · `src/components/` UI compartida · `src/lib/` plantillas seguras, router, datos · `src/styles/` tokens y CSS.
- Agregar un estilo de Cubix Motion: una ficha en `data/motion/styles.json` (+ videos en `videos.json`). Un producto/servicio/recurso: su JSON en `data/`. No hay que tocar código.
- Estados válidos: `data/status.json`. Nada se publica ni se envía: contacto y brief solo generan texto local.
- Los videos reales viven en Google Drive (>10 MB); la web solo enlaza vista previa. `assets/video/` (ignorado por git) permite probar videos locales.
- Pendientes de recursos originales: logo vectorial (SVG/AI) y fotogramas/videos autorizados. Ver informe de entrega.

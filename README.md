# Imprenta Reyes

Web de [Imprenta Reyes](https://www.imprentareyes.es/) (Santa Cruz de Tenerife): 38 productos con configurador, presupuestos, blog y ayuda. Next.js 16 con exportación estática. Los pedidos y formularios se envían por WhatsApp o email; no hay carrito, registro ni pago.

## Desarrollo

```bash
npm install
npm run dev
```

`npm run check` pasa lint, tipos y build.

## Contenido

- `src/content/*.json`: productos, categorías, blog y textos legales.
- `src/lib/site.ts`: teléfono, WhatsApp, email, horario y redes.
- `src/lib/faq.ts`: preguntas frecuentes.
- `src/app/es/preparar-archivos/page.tsx`: guía de archivos.
- `public/img`: imágenes originales. `npm run images` genera las variantes WebP en `public/_img` (no se suben al repo).

Precios: `src/content/tarifas.json` reproduce los de imprentareyes.es (2.175 pruebas del 28 y 29 de diciembre de 2026, en `docs/research/imprentareyes/precios-reales.json`). `python3 scripts/ajustar.py` los recalcula. `python3 scripts/tarifas.py exportar hoja.xlsx` crea la hoja editable e `importar` lleva los cambios a la web.

`scripts/extraer-contenido.py <carpeta>` regenera los JSON a partir de una copia HTML de la web anterior. Sobrescribe los cambios hechos a mano en `src/content`.

## Publicación

Cada push a `main` o a una rama `claude/…` ejecuta `.github/workflows/pages.yml`.

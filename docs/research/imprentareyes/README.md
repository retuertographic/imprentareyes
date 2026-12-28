# Informe de Imprenta Reyes

- `metricas/`: `original.json` (portada en escritorio, tres pases), `optimizada.json` (web publicada), `imagenes.json`, `axe-*.json` y `movil-*.json`. Los datos `*-original` de accesibilidad, móvil e imágenes salen de una copia de las páginas, porque la web actual limita las visitas automáticas.
- `informe/informe.json`: textos. Para regenerar, ejecuta en `informe/` los scripts de la skill `web-relanzamiento-rgd`: `build_report.py informe.json`, `export_report.cjs informe.html <salida>.pdf` y `build_slides.py informe.json`.

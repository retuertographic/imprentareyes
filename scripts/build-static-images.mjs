// Genera variantes WebP de public/ en public/_img/<ruta>-<ancho>.webp (GitHub Pages no tiene optimizador).
// Los anchos son los de images en next.config.ts. Nunca amplía: por encima del original repite su tamaño.
import { copyFile, mkdir, readdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const PUBLIC = path.resolve("public");
const OUT = path.join(PUBLIC, "_img");
const WIDTHS = [200, 280, 384, 540, 640, 828, 1080, 1200, 1600, 1920];

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (p !== OUT) yield* walk(p);
    } else if (/\.(jpe?g|png|webp)$/i.test(e.name)) yield p;
  }
}

let n = 0;
async function variants(file) {
  const { mtimeMs } = await stat(file);
  const { width } = await sharp(file).metadata();
  const base = path.join(OUT, path.relative(PUBLIC, file).replace(/\.\w+$/, ""));
  await mkdir(path.dirname(base), { recursive: true });
  let full;
  for (const w of WIDTHS) {
    const dest = `${base}-${w}.webp`;
    if ((await stat(dest).catch(() => null))?.mtimeMs > mtimeMs) {
      if (w >= width) full ??= dest;
      continue;
    }
    if (full) await copyFile(full, dest);
    else await sharp(file).resize({ width: w, withoutEnlargement: true }).webp({ quality: 76 }).toFile(dest);
    if (w >= width) full ??= dest;
    n++;
  }
}
const files = await Array.fromAsync(walk(PUBLIC));
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let f = files.pop(); f; f = files.pop()) await variants(f);
}));
console.log(`${n} variantes WebP generadas en public/_img`);

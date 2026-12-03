#!/usr/bin/env node
/**
 * Comprime fotos para la web con los parámetros del Método Roaming.
 *
 *   node scripts/fotos.mjs scripts/fotos-parla.json      (lista de fotos)
 *   node scripts/fotos.mjs foto.jpg pizza-rucula portada  (una sola foto)
 *
 * Tipos:
 *   portada   → 1600×900 WebP q75  (objetivo 150–250 KB)
 *   cuadrada  → 800×800  WebP q75  (menos de 100 KB)
 *   og        → 1200×630 JPG  q80  (para compartir; algunas redes no leen WebP)
 *
 * - Nunca toca el original: lee la entrada y escribe en public/img/.
 * - Sin metadatos: sharp no copia EXIF/GPS salvo que se pida con withMetadata().
 * - "foco" opcional: attention (por defecto), centre, north, south, east, west…
 * - "ajuste" opcional: { "brillo": 1.05, "saturacion": 1.0 } para fotos nocturnas.
 *   HEIC: sharp no lo lee en Windows. Convertir antes con heic-convert (ver _herramientas/convertir.mjs).
 */
import sharp from "sharp";
import { readFile, mkdir, stat } from "node:fs/promises";
import path from "node:path";

const TIPOS = {
  portada: { w: 1600, h: 900, fmt: "webp", q: 75, maxKB: 250 },
  cuadrada: { w: 800, h: 800, fmt: "webp", q: 75, maxKB: 100 },
  og: { w: 1200, h: 630, fmt: "jpg", q: 80, maxKB: 200 },
};
const SALIDA = path.resolve("public/img");

async function procesar({ entrada, nombre, tipo, foco = "attention", ajuste }) {
  const t = TIPOS[tipo];
  if (!t) throw new Error(`Tipo desconocido: ${tipo} (usá portada, cuadrada u og)`);
  const posicion = foco === "attention" ? sharp.strategy.attention : foco;
  const archivo = path.join(SALIDA, `${nombre}.${t.fmt}`);

  // Baja la calidad de a 5 puntos si se pasa del objetivo de peso (mínimo 55).
  for (let q = t.q; q >= 55; q -= 5) {
    let img = sharp(entrada).rotate().resize(t.w, t.h, { fit: "cover", position: posicion });
    if (ajuste) img = img.modulate({ brightness: ajuste.brillo ?? 1, saturation: ajuste.saturacion ?? 1 });
    img = t.fmt === "webp" ? img.webp({ quality: q, effort: 6 }) : img.jpeg({ quality: q, mozjpeg: true });
    await img.toFile(archivo);
    const kb = (await stat(archivo)).size / 1024;
    if (kb <= t.maxKB || q - 5 < 55) {
      console.log(`✓ ${path.basename(archivo).padEnd(34)} ${t.w}×${t.h}  ${kb.toFixed(0)} KB  q${q}`);
      return;
    }
  }
}

await mkdir(SALIDA, { recursive: true });
const [a, b, c, d] = process.argv.slice(2);
if (!a) {
  console.log("Uso: node scripts/fotos.mjs lista.json  |  node scripts/fotos.mjs foto.jpg nombre tipo [foco]");
  process.exit(1);
}
if (a.endsWith(".json")) {
  const lista = JSON.parse(await readFile(a, "utf8"));
  const base = path.resolve(path.dirname(a), lista.carpeta || ".");
  for (const f of lista.fotos) await procesar({ ...f, entrada: path.resolve(base, f.entrada) });
} else {
  await procesar({ entrada: a, nombre: b, tipo: c, foco: d });
}

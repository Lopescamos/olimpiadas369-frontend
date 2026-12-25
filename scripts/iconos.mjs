// Fuente de íconos (Material Symbols Outlined) con solo los íconos que usa la web.
//   node scripts/iconos.mjs              comprueba que cada ícono usado en src/app esté en ICONOS
//   node scripts/iconos.mjs --descargar  baja de Google Fonts la fuente con exactamente ICONOS
// Al usar un ícono nuevo: agrégalo a ICONOS y corre `npm run iconos`.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FUENTE = join(RAIZ, 'src/fonts/material-symbols-outlined.woff2');

/** En orden alfabético: Google Fonts lo exige. */
export const ICONOS = [
  'add', 'add_photo_alternate', 'arrow_back', 'check', 'chevron_right', 'close', 'cloud_off',
  'download', 'expand_more', 'fact_check', 'flip_camera_ios', 'group', 'history', 'home',
  'hourglass_top', 'image_not_supported', 'inbox', 'info', 'leaderboard', 'location_on', 'logout',
  'manage_search', 'menu', 'more_vert', 'person_add', 'person_search', 'schedule', 'search', 'send',
  'table_view', 'travel_explore', 'upload', 'view_agenda', 'visibility', 'warning',
];

/** Íconos que aparecen en las plantillas: contenido de <mat-icon> y el input `icon` del estado vacío. */
function iconosUsados() {
  const usados = new Map();
  const carpeta = join(RAIZ, 'src/app');
  for (const relativo of readdirSync(carpeta, { recursive: true })) {
    if (!/\.(ts|html)$/.test(relativo) || relativo.endsWith('.spec.ts')) continue;
    const codigo = readFileSync(join(carpeta, relativo), 'utf8');
    const anotar = (nombre) => usados.set(nombre, [...(usados.get(nombre) ?? []), relativo]);
    for (const [, contenido] of codigo.matchAll(/<mat-icon\b[^>]*>([\s\S]*?)<\/mat-icon>/g)) {
      const texto = contenido.trim();
      if (texto.startsWith('{{')) {
        for (const [, nombre] of texto.matchAll(/'([a-z0-9_]+)'/g)) anotar(nombre);
      } else if (/^[a-z0-9_]+$/.test(texto)) {
        anotar(texto);
      }
    }
    for (const [, nombre] of codigo.matchAll(/\bicon="([a-z0-9_]+)"/g)) anotar(nombre);
  }
  return usados;
}

async function descargar() {
  const ejes = 'opsz,wght,FILL,GRAD@24,400,0..1,0';
  const url = `https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:${ejes}&icon_names=${[...ICONOS].sort().join(',')}&display=block`;
  // Google entrega woff2 solo a navegadores modernos.
  const agente = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' };
  const css = await (await fetch(url, { headers: agente })).text();
  const woff2 = css.match(/url\((https:\/\/fonts\.gstatic\.com[^)]+)\)/)?.[1];
  if (!woff2) throw new Error(`Google Fonts no devolvió la fuente:\n${css.slice(0, 300)}`);
  const datos = Buffer.from(await (await fetch(woff2)).arrayBuffer());
  writeFileSync(FUENTE, datos);
  console.log(`Íconos: ${ICONOS.length} en ${FUENTE} (${(datos.length / 1024).toFixed(1)} kB).`);
}

function verificar() {
  const faltan = [...iconosUsados()].filter(([nombre]) => !ICONOS.includes(nombre));
  if (faltan.length > 0) {
    console.error(`Íconos: ${faltan.length} usado(s) sin estar en la fuente. Agrégalos a ICONOS en scripts/iconos.mjs y corre npm run iconos:`);
    for (const [nombre, archivos] of faltan) console.error(`  ${nombre}  (${[...new Set(archivos)].join(', ')})`);
    process.exit(1);
  }
  console.log('Íconos: todos los íconos usados están en la fuente.');
}

if (process.argv.includes('--descargar')) await descargar();
else verificar();

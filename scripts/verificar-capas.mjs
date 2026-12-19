// Comprueba que ninguna capa interna dependa de una externa. Uso: npm run capas
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = resolve(dirname(fileURLToPath(import.meta.url)), '../src/app');
const CAPAS = ['domain', 'application', 'infrastructure', 'presentation'];

/** Capas que cada una NO puede importar. */
const PROHIBIDO = {
  domain: ['application', 'infrastructure', 'presentation'],
  application: ['presentation'],
  infrastructure: ['presentation'],
  presentation: ['infrastructure'],
};

/** Contextos que todavía no pasaron a la estructura nueva. Cada rama quita el suyo. */
const PENDIENTES = ['iam', 'registro', 'imagenes', 'exportacion', 'audit'];

const ubicar = (ruta) => {
  const [contexto, capa] = relative(APP, ruta).split(sep);
  return { contexto, capa: CAPAS.includes(capa) ? capa : null };
};

const archivos = readdirSync(APP, { recursive: true })
  .filter((f) => f.endsWith('.ts') && !f.endsWith('.spec.ts'))
  .map((f) => join(APP, f));

const errores = [];
for (const archivo of archivos) {
  const origen = ubicar(archivo);
  if (!origen.capa || PENDIENTES.includes(origen.contexto)) continue;
  const codigo = readFileSync(archivo, 'utf8');
  for (const [, ruta] of codigo.matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)) {
    const destino = ubicar(resolve(dirname(archivo), ruta));
    if (PENDIENTES.includes(destino.contexto)) continue;
    if (PROHIBIDO[origen.capa].includes(destino.capa)) {
      errores.push(`${relative(APP, archivo)}: ${origen.capa} no puede importar ${ruta}`);
    }
  }
}

if (errores.length > 0) {
  console.error(`Capas: ${errores.length} dependencia(s) no permitida(s)\n${errores.join('\n')}`);
  process.exit(1);
}
const aviso = PENDIENTES.length > 0 ? ` Sin revisar: ${PENDIENTES.join(', ')}.` : '';
console.log(`Capas: sin dependencias no permitidas.${aviso}`);

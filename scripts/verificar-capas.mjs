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

/** Capa de un archivo dentro de su contexto, o null si está en la raíz de la app. */
const capaDe = (ruta) => {
  const capa = relative(APP, ruta).split(sep)[1];
  return CAPAS.includes(capa) ? capa : null;
};

const archivos = readdirSync(APP, { recursive: true })
  .filter((f) => f.endsWith('.ts') && !f.endsWith('.spec.ts'))
  .map((f) => join(APP, f));

const errores = [];
for (const archivo of archivos) {
  const origen = capaDe(archivo);
  if (!origen) continue;
  const codigo = readFileSync(archivo, 'utf8');
  for (const [, ruta] of codigo.matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)) {
    const destino = capaDe(resolve(dirname(archivo), ruta));
    if (PROHIBIDO[origen].includes(destino)) {
      errores.push(`${relative(APP, archivo)}: ${origen} no puede importar ${ruta}`);
    }
  }
}

if (errores.length > 0) {
  console.error(`Capas: ${errores.length} dependencia(s) no permitida(s)\n${errores.join('\n')}`);
  process.exit(1);
}
console.log('Capas: sin dependencias no permitidas.');

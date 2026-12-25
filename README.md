# Olimpiadas 369 — Frontend web

Web en Angular para revisar y gestionar la digitalización por foto de las fichas de Olimpiadas 369.
Se usa desde laptop o celular y consume el backend en Spring Boot.

## Cómo correrlo

Necesitas Node 24 y el backend corriendo.

```bash
npm install
npm start        # http://localhost:4200
```

La dirección del backend está en `src/environments/environment.ts`. El puerto debe coincidir con
`SERVER_PORT` en el `.env` del backend.

| Comando | Qué hace |
|---|---|
| `npm start` | Levanta la web en desarrollo |
| `npm run build` | Compila para producción |
| `npm test` | Comprueba las capas y los íconos, y corre los tests |
| `npm run capas` | Solo comprueba las capas |
| `npm run iconos` | Vuelve a bajar la fuente de íconos con la lista de `scripts/iconos.mjs` |

La fuente de íconos solo trae los que usa la web. Para usar uno nuevo, agrégalo a `ICONOS` en
`scripts/iconos.mjs` y corre `npm run iconos`; si lo olvidas, `npm test` lo avisa.

## Arquitectura

Un módulo por bounded context, igual que el backend, cada uno con cuatro capas:

```
src/app/<contexto>/
├── domain/            # entidades, enums y reglas, sin depender de nada más
├── application/       # lo único que usan las vistas
│   ├── *.store.ts     # estado con signals: datos, carga y error
│   └── services/      # casos de uso, solo cuando hay varios pasos
├── infrastructure/    # llamadas a la API y conversión de respuestas
└── presentation/      # vistas, componentes y guards
```

| Contexto | Qué cubre |
|---|---|
| `iam` | Inicio de sesión, usuarios y asignación a sedes |
| `registro` | Sedes, bloques, claves, revisión y ranking |
| `imagenes` | Subir y reemplazar fotos |
| `vision` | Pedir que se procese una foto |
| `exportacion` | Excel por bloque |
| `audit` | Historial de acciones, solo administradores |
| `shared` | Errores, avisos, sede activa y menú |

Las vistas nunca llaman a `infrastructure`: `npm test` falla si alguna lo hace.

## Estado del proyecto

Las pantallas siguen [`docs/user-flows-web.md`](docs/user-flows-web.md). Cuáles están hechas y cuáles
esperan al backend se ve en [`state/flujos-web.md`](state/flujos-web.md).

En [`state/`](state/) está el estado de cada contexto y, en
[`state/pendientes.md`](state/pendientes.md), lo que falta en el backend.

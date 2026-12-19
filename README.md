# Olimpiadas 369 — Frontend Web (Angular)

Frontend web (responsive, laptop + celular) para la revisión y gestión del flujo de digitalización por foto de las fichas de Olimpiadas 369. Consume el backend Spring Boot monolítico modular.

## Stack

- Angular 21 (standalone components, sin NgModules)
- Angular Material + CDK
- ngx-translate (i18n — fallback `es`)
- RxJS
- JWT en localStorage, inyectado por HTTP interceptor

## Arquitectura por capas (DDD por bounded context)

Espejo del backend — un módulo por bounded context, cada uno con las cuatro capas de DDD adaptadas a frontend:

```
src/app/
├── shared/                  # base classes, layout, servicios transversales
├── iam/                     # auth, usuarios, roles, invitaciones
├── registro/                # sedes, bloques, lotes, registros, claves
├── imagenes/                # subida de lotes, signed URLs
├── vision/                  # reprocesar ficha, estados de visión
├── exportacion/             # exportar Excel por bloque / sede
└── audit/                   # log de auditoría (solo admin)
```

Cada bounded context sigue el patrón:

```
<bc>/
├── domain/model/            # entidades (clases) y enums
├── infrastructure/<x>-api/  # endpoint + assembler + response + api
└── presentation/
    ├── views/               # pantallas lazy-loaded
    ├── components/          # piezas reusables del contexto
    └── guards/              # (solo iam)
```

## Configuración

`src/environments/environment.ts` — paths de endpoints. Si tu backend usa otros, se cambian ahí solo.

Convención asumida (REST estándar):

| Recurso            | Path base                       |
|--------------------|---------------------------------|
| Auth               | `/api/v1/authentication`        |
| Usuarios           | `/api/v1/usuarios`              |
| Sedes              | `/api/v1/sedes`                 |
| Bloques            | `/api/v1/bloques`               |
| Lotes              | `/api/v1/lotes`                 |
| Registros          | `/api/v1/registros`             |
| Clave respuestas   | `/api/v1/claves-respuestas`     |
| Imágenes           | `/api/v1/imagenes`              |
| Visión             | `/api/v1/vision`                |
| Exportación        | `/api/v1/exportacion`           |
| Auditoría          | `/api/v1/auditoria`             |

## Scripts

```bash
npm install
npm start           # ng serve
npm run build       # ng build (producción)
```

## Lo que falta (siguiente iteración)

- Figma (una vez validados los flujos). Ver `docs/design-tokens.md` cuando se cree.
- Tests unitarios de services y vistas (`npm test`).
- Pipeline CI/CD → Firebase Hosting.

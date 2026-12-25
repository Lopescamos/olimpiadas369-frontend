# Estado — Shared (transversal)

**Estado global:** implementado en `feature/shared`. Actualizado 2026-12-19.

## Alcance

Lo que usan todos los bounded contexts: clases base, errores de la API, avisos al usuario, sede
activa y el menú principal.

## Lo que ya existe

- `domain/model/`: `BaseEntity`, `ApiError`.
- `application/`: `NotificationService`, `CurrentSedeStore`, `SesionVencidaService`, `mensajeDeError`.
- `infrastructure/`: `BaseApiEndpoint`, `BaseAssembler`, `httpErrorInterceptor`.
- `presentation/`: menú principal, diálogo de confirmación y estado vacío.
- `scripts/verificar-capas.mjs`: falla si una capa interna importa una externa. Corre con
  `npm test` o solo con `npm run capas`.

## Lo que estaba mal y se corrigió

- `BaseEntity` estaba en `infrastructure`, así que todo `domain` dependía de ella.
- Las notificaciones y la sede activa estaban en `presentation`.
- El interceptor cerraba la sesión solo con 401. El backend responde **403 sin cuerpo** cuando el
  token falta o venció, y 403 con `code: FORBIDDEN` cuando el rol no alcanza.
- El interceptor borraba todo `localStorage` y mostraba un aviso que se duplicaba con el de la vista.
- La fuente de íconos cargada no era la que usaba Material: los íconos salían como texto.
- El menú tapaba el contenido en celular.
- `ngx-translate` estaba configurado pero ninguna vista lo usaba: se quitó el 2026-12-25 junto con su
  archivo de textos. Si algún día la web necesita otro idioma, habrá que volver a agregarlo.

## Pendientes propios

Ninguno.

## Depende del backend

- [ ] 401 sin token (ver `pendientes.md`, punto 13).

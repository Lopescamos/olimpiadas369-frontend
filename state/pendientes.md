# Pendientes — lo que no encaja entre el frontend y el backend

> Contrastado el 2026-12-19 contra `docs/contrato-api.md` del backend (versión del 2026-12-18).
> Aquí va lo que **no se puede resolver desde este repositorio**. El detalle por módulo está en
> `estado-<bounded-context>.md`.

## Bloquean una pantalla

| # | Qué falta en el backend | Qué afecta en la web | Requisito |
|---|---|---|---|
| 1 | `GET /registros?bloqueId=&estado=` | No se pueden listar las fichas pendientes de un bloque | RF-27 |
| 2 | Las 20 respuestas en `GET /registros/{id}` | No se ven las respuestas marcadas | RF-27 |
| 3 | `PUT /registros/{id}` y `PUT /registros/{id}/respuestas` | No se puede corregir una ficha ni anular una pregunta | RF-28, RF-29 |
| 4 | `GET /sugerencias/apellidos` y `GET /sugerencias/colegios` | No hay autocompletado | RF-28 |
| 5 | `GET /exportaciones/sede/{id}.xlsx` | No se puede exportar la sede completa | RF-45 |

## Funcionan a medias

| # | Comportamiento del backend | Consecuencia en la web |
|---|---|---|
| 6 | La respuesta de Gemini no se interpreta | Las fichas nuevas llegan vacías |
| 7 | No hay calificación automática contra la clave | El puntaje de una ficha nueva queda en 0 |
| 8 | `reprocesar-registro` crea otra ficha en vez de actualizar la existente | Reprocesar duplica la ficha en el bloque |
| 9 | `GET /registros/confirmados` no trae la hora de finalización | El ranking no puede desempatar por hora |
| 10 | Subir fotos no actualiza `totalFotosRecibidas` ni el `estado` del lote | El avance del lote no es fiable |
| 11 | `seleccionar` no rechaza un bloque ya tomado ni guarda quién lo tomó | La web no puede mostrar quién trabaja un bloque |
| 12 | `completar` no comprueba que todas las fichas estén confirmadas | Un bloque puede cerrarse incompleto |
| 17 | Reemplazar una foto y procesarla crea otra ficha; la anterior queda igual | La web solo lo permite en fichas sin confirmar, para no contar dos veces al alumno |

## Sesión y errores

| # | Comportamiento del backend | Consecuencia en la web |
|---|---|---|
| 13 | Sin token, o con el token vencido, responde 403 sin cuerpo en vez de 401 | La web distingue este caso por la ausencia de cuerpo |
| 14 | El login con un correo mal formado responde 500 | La web valida el formato antes de enviar |
| 15 | No hay `/auth/refresh` ni `/auth/me` | La sesión dura 60 minutos, y el nombre se pide aparte a `/usuarios/{id}` |
| 16 | La URL firmada de las fotos no vence | No guardarla ni compartirla |

## Cuidado

Las zonas censuradas (DNI y celular) no están calibradas con la ficha real. **No subir fichas reales**
hasta que el backend lo resuelva.

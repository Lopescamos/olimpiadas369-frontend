# Estado — Bounded Context: Registro

**Estado global:** implementado con lo que ofrece la API; la revisión es parcial. Actualizado 2026-12-19.

| Parte | Rama | Estado |
|---|---|---|
| Sedes, bloques e inicio | `feature/sedes-bloques` | Implementado |
| Claves de respuestas | `feature/claves` | Implementado |
| Revisión de fichas | `feature/revision` | Parcial: lo demás depende del backend |
| Avance de otras sedes | `feature/flujos-web` | Implementado, solo ADMIN |
| Ranking | `feature/ranking-exportacion` | Implementado, sin desempate por hora |

## Sedes y bloques

**Lo que ya existe:** `SedesStore`, `BloquesStore`, `SedesApi`, `BloquesApi`, los diálogos para crear
y las vistas de inicio, sedes y bloques. Tests: `BloquesStore` (4).

**Lo que estaba mal y se corrigió:**

| Antes | Contrato real |
|---|---|
| Grados `PRIMARIA_3`, `INICIAL_5` | `TERCERO`, `CINCO`, siempre junto con el nivel |
| La sede se creaba sin fecha | `fechaEvento` es obligatoria |
| `activa` en la sede | No existe: llega `estado` (`PROGRAMADA`, `EN_CURSO`, `CERRADA`) |
| Avance, clave cargada y quién bloqueó el bloque | No llegan: se quitaron de las tarjetas |
| `/bloques/{id}/tomar` | `/bloques/{id}/seleccionar` |
| Cualquiera podía crear bloques | Solo ADMIN |

**Depende del backend:**

- [ ] Saber quién tomó un bloque y rechazarlo si ya está tomado (RF-14).
- [ ] Comprobar que todas las fichas estén confirmadas antes de completar. Hoy solo se advierte.
- [ ] Soltar un bloque sin completarlo (`POST /bloques/{id}/liberar`).

## Claves de respuestas

**Lo que ya existe:** `ClavesStore`, `CorregirClaveUseCase`, `ClaveRespuestasApi`, la vista para buscar
y crear claves, y el diálogo para corregir una pregunta. Tests: `ClavesStore` (6).

**Lo que estaba mal y se corrigió:**

| Antes | Contrato real |
|---|---|
| `/claves-respuestas/buscar` | `GET /claves?curso=&nivel=&grado=`; un 404 significa que falta la clave |
| `respuestas: [{ numero, correcta }]` | `detalles: [{ numeroPregunta, opcionCorrecta }]`, exactamente 20 |
| Guardar una clave existente la volvía a crear (409) | Caso A: `PUT /claves/{id}`, una pregunta por vez |
| `/corregir` con `ANULAR_PREGUNTA` | Caso B: `POST /claves/{id}/pregunta-invalida` |
| No se veía el historial | `GET /claves/{id}/correcciones` |

**Cuidado:** el Caso B suma 1 punto cada vez que se aplica. La web no deja repetirlo en la misma
pregunta, pero el backend no lo impide.

**Depende del backend:**

- [ ] El Caso A solo da puntajes correctos sobre fichas ya calificadas, y todavía no hay
  calificación automática.

## Revisión de fichas

**Lo que ya existe:** `RevisionStore`, `AbrirFichaUseCase`, `FichasPorRevisarStore`, `RegistrosApi` y la
vista con la foto censurada junto a los datos. Se puede tomar, confirmar y reemplazar la foto.
Tests: `RevisionStore` (5).

**Lo que estaba mal y se corrigió:**

| Antes | Contrato real |
|---|---|
| `GET /registros?bloqueId=&soloPendientes=` | No existe. Solo se listan las confirmadas: `/registros/confirmados?bloqueId=` |
| Estado `LIBRE` | `EXTRAIDO`, `EN_REVISION`, `CON_OBSERVACION`, `CONFIRMADO` |
| `/registros/{id}/imagen-url` | `/imagenes/{imagenId}/signed-url`, con el `imagenId` de la ficha |
| Edición, respuestas, autocompletado y liberar | No existen todavía: se quitaron de la pantalla |
| Confirmar guardaba y confirmaba a la vez, sin esperar | Solo confirma |

**Solución temporal:** como la API no lista las fichas sin confirmar, `FichasPorRevisarStore` guarda en
el navegador los números de las que se subieron desde él. Las que se suban con la app móvil o desde
otro equipo **no aparecen**. Se elimina cuando exista `GET /registros?bloqueId=&estado=`.

**Depende del backend** (puntos 1 a 4 y 17 de `pendientes.md`):

- [ ] Listar las fichas por estado.
- [ ] Ver y corregir las 20 respuestas, los datos del alumno y anular preguntas.
- [ ] Sugerencias de apellidos y colegios.
- [ ] Rechazar una ficha que ya está revisando otra persona, y poder soltarla.

## Ranking

**Lo que ya existe:** `RankingStore`, `calcularRanking` y su vista. Tests: `calcularRanking` (2).

`/bloques/{id}/ranking` no existe, así que la web lo calcula con las fichas confirmadas. Los empates
comparten puesto.

**Depende del backend:** [ ] La hora de finalización, para desempatar (RF-42).

## Avance de otras sedes

`AvanceStore` y `ContarConfirmadasUseCase` cuentan las fichas confirmadas de cada bloque, también en el
inicio. Como la API no ofrece conteos, se pide la lista de cada bloque, hasta cuatro a la vez. Tests:
`AvanceStore` (3).

**Depende del backend:**

- [ ] Conteos de fichas por bloque, totales y confirmadas.

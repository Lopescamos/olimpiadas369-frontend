# Estado — Bounded Context: Registro

**Estado global:** en curso, por ramas. Actualizado 2026-12-19.

| Parte | Rama | Estado |
|---|---|---|
| Sedes, bloques e inicio | `feature/sedes-bloques` | Implementado |
| Claves de respuestas | `feature/claves` | Implementado |
| Revisión de fichas | `feature/revision` | Pendiente |
| Ranking | `feature/ranking-exportacion` | Pendiente |

## Sedes y bloques

**Lo que ya existe:** `SedesStore`, `BloquesStore`, `SedesApi`, `BloquesApi`, los diálogos para crear
y las vistas de inicio, sedes y bloques. Tests: `BloquesStore` (4).

**Lo que estaba mal y se corrigió:**

| Antes | Contrato real |
|---|---|
| Grados `PRIMARIA_3`, `INICIAL_5` | `TERCERO`, `CINCO`, siempre junto con el nivel |
| Faltaba el curso `CIENCIA` | Agregado |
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

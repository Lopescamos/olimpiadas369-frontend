# Estado — Bounded Context: Registro

**Estado global:** en curso, por ramas. Actualizado 2026-12-19.

| Parte | Rama | Estado |
|---|---|---|
| Sedes, bloques e inicio | `feature/sedes-bloques` | Implementado |
| Claves de respuestas | `feature/claves` | Pendiente |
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

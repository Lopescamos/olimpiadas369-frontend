# Estado — Bounded Context: Auditoría (`audit`)

**Estado global:** implementado (4 capas) en `feature/auditoria`. Actualizado 2026-12-19.

## Alcance

Consultar quién hizo qué, por persona o por elemento. Solo ADMIN.

## Lo que ya existe

`AuditoriaStore`, `AuditoriaApi`, `catalogo-auditoria` (traduce los nombres de los comandos) y la vista.
**Tests:** `AuditoriaStore` (3).

## Lo que estaba mal y se corrigió

| Antes | Contrato real |
|---|---|
| `GET /auditoria?limit=100` con las últimas acciones | No existe: hay que buscar por usuario o por entidad + id |
| `usuarioNombre`, `detalle`, `ocurridoEn` | Llegan `usuarioId` y `createdAt`; el nombre se cruza con `/usuarios` |

## Depende del backend

- [ ] Filtros por acción y por fechas, y listar las acciones recientes.
- [ ] Al procesar una foto se guarda el número de la ficha bajo la entidad `Imagen`. Por eso la web no
  ofrece buscar por imagen.
- [ ] `seleccionar` un bloque no queda auditado.

# Estado — Bounded Context: Exportación

**Estado global:** implementado en `feature/ranking-exportacion`. Actualizado 2026-12-19.

## Alcance

Descargar el Excel de un bloque, desde su pantalla o desde el ranking. El archivo lo genera el backend.

## Lo que ya existe

`ExportacionStore`, `ExportacionApi` y la vista. No tiene `domain/`: usa el `Bloque` de Registro.
**Tests:** `ExportacionStore` (2).

## Lo que estaba mal y se corrigió

| Antes | Contrato real |
|---|---|
| `/exportacion/bloques/{id}` | `/exportacion/bloques/{id}.xlsx` |
| Botón para exportar la sede completa | Esa ruta no existe: se quitó |
| Error genérico sin fichas confirmadas | El 422 llega en texto plano: se reconoce por el estado |

## Depende del backend

- [ ] Excel de toda la sede (RF-45).
- [ ] Exportar solo lo trabajado por el tutor (RF-44).
- [ ] Plantilla oficial (RF-46).

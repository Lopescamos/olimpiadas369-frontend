# Estado — Bounded Context: Visión

**Estado global:** implementado en `feature/captura`. Actualizado 2026-12-19.

## Alcance

Solo tiene `infrastructure/` (`VisionApi`): pedir que se procese una foto. No tiene pantallas ni
reglas propias; la orquestación está en los casos de uso de Imágenes.

## Lo que estaba mal y se corrigió

| Antes | Contrato real |
|---|---|
| `/vision/registros/{id}/reprocesar` | `/vision/procesar-imagen/{imagenId}` |
| Esperaba estado y confianza | Responde solo el id del registro |

No se usa `/vision/reprocesar-registro/{id}`: hoy crea una ficha nueva y deja la anterior duplicada.

## Depende del backend

- [ ] Interpretar la respuesta de Gemini: hoy las fichas nuevas llegan vacías.
- [ ] Actualizar la ficha al reprocesar, en vez de duplicarla.

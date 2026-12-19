# Estado — Bounded Context: Imágenes

**Estado global:** implementado (4 capas) en `feature/captura`. Actualizado 2026-12-19.

## Alcance

Subir fotos desde la web, como respaldo de la app móvil, y mostrar la versión censurada.

## Lo que ya existe

- `domain/`: `FotoEnCola` y la validación de archivos (JPG o PNG, hasta 15 MB).
- `application/`: `CapturaStore`, `AbrirLoteUseCase`, `SubirFotoUseCase`.
- `infrastructure/`: `ImagenesApi`.
- `presentation/`: pantalla para subir fotos.
- **Tests:** `CapturaStore` (5).

## Lo que estaba mal y se corrigió

| Antes | Contrato real |
|---|---|
| Todas las fotos juntas a `/imagenes/lote` | Una por petición: `POST /imagenes?loteId=&ordenEnLote=`, campo `file` |
| No abría el lote | Primero se toma el bloque y se abre el lote |
| Suponía que la foto se procesaba sola | Hay que llamar a `/vision/procesar-imagen/{id}` por cada una |
| Reemplazar la foto por ficha | Se reemplaza por imagen: `/imagenes/{id}/reemplazar` |

Si falla una foto, el resto sigue. Reintentar no vuelve a subir las que ya llegaron al servidor.

## Pendientes propios

- [ ] Comprimir las fotos antes de subirlas (RNF-11). Falta confirmar que cambiar el tamaño no
  desplace las zonas que el backend tapa.
- [ ] Retomar un lote a medias después de recargar la página.

## Depende del backend

- [ ] Calibrar la censura de DNI y celular. Hasta entonces la pantalla pide no subir fichas reales.
- [ ] Que subir fotos actualice `totalFotosRecibidas` y el estado del lote.
- [ ] URLs de las fotos que venzan (ADR-010).

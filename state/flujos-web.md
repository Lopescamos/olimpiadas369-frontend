# Estado — Pantallas según `docs/user-flows-web.md`

> Contrastado el 2026-12-19. Cada fila es una sección del documento de flujos. "Espera al backend"
> quiere decir que la ruta necesaria no existe todavía en su contrato.

| Sección | Pantalla | Estado |
|---|---|---|
| 1 | Login | Hecho |
| 2 | Home: bloques propios y fichas confirmadas | Hecho. El total de fichas espera al backend |
| 3.1 | Sedes | Hecho |
| 3.2 | Invitar tutores y reactivar si el correo ya existe | Hecho, de una persona por vez |
| 3.3 | Invitado del día | Espera al backend |
| 3.4 | Empleados: búsqueda por nombre | Hecho en Usuarios. El historial de sedes espera al backend |
| 3.5 | Cierre de evento | Espera al backend |
| 4 | Clave de respuestas, "Corregir opción" y "Dar el punto a todos" | Hecho |
| 5 | Lista de fichas pendientes de un lote | Espera al backend. Solo se ven las subidas desde ese navegador |
| 5.1 | Revisión: foto, datos y confirmar | Hecho |
| 5.1 | Corregir datos, 20 respuestas, anular, autocompletar y observación manual | Espera al backend |
| 5.2 | Editar foto: elegir dispositivo | Parcial, ver abajo |
| 6 | Continuar trabajo de otro tutor | Espera al backend |
| 7 | Observación de otras sedes | Hecho |
| 8 | Marcar completado y ranking en vivo | Hecho, sin desempate por hora |
| 8 | Exportar un bloque | Hecho |
| 8 | Exportar solo lo propio (tutor) o toda la sede (admin) | Espera al backend |
| 9 | Auditoría | Hecho, buscando por persona o por elemento |

## Decisiones

- **Subir fotos desde la web:** el documento reserva la captura a la app móvil. Como esa app no existe y
  la API no lista las fichas pendientes, la web lo permite **solo en desarrollo**, para poder probar la
  revisión. Se controla con `subidaDeFotos` en `src/environments/`.
- **Editar foto:** hoy hay un botón "Reemplazar foto", solo en fichas sin confirmar. El diálogo con las
  dos opciones se hará cuando se puedan corregir los campos y exista la app móvil a la cual enviar.

## Por aclarar en los documentos

- "Editar desde web": `user-flows-web.md` (5.2) dice que no se vuelve a tomar la foto. La historia US-14 y
  la sección 9.10 del contexto de negocio dicen que sí se puede.
- El curso `CIENCIA` se quitó del contrato el 2026-12-19 y también de la web. El enum del backend se debe
  revisar aparte.

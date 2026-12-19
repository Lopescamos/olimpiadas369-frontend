# User Flows — Web (Angular)

> Pantallas y navegación de la SPA Angular, responsive (laptop o celular). Cubre todo lo que no
> es captura de fotos: revisión/corrección, clave de respuestas, concurrencia, ranking,
> exportación y gestión de accesos. El rol Administrador ve todo lo del Tutor más las pantallas
> exclusivas marcadas `[ADMIN]`.
>
> Recordatorio de plataforma (ver `backend/docs/user-flows.md`, sección 0): abrir esta misma app
> desde el navegador de un celular sigue siendo "Web", no la app Flutter.
>
> Fuente de las reglas: `backend/docs/olimpiadas369-contexto-negocio-backend.md` (secciones 9.3,
> 9.11 a 9.14) + `backend/docs/user-flows.md` (flujos 1, 4, 5, 6, 7, 8) +
> `backend/docs/user-stories.md` (US-01 a US-05, US-09 a US-18) +
> `backend/docs/requisitos.md` (RF-01 a RF-12, RF-27 a RF-46).

## 1. Login

**Pantalla:** correo + contraseña (mismo JWT que la app móvil).

- Éxito → Home (sección 2).
- Cuenta desactivada → mensaje claro; solo un admin puede reactivarla (sección 3).

## 2. Home — lista de trabajo propio

**Pantalla:** lotes/bloques del tutor logueado, dentro de su sede — no muestra el avance de otros tutores ni de otras sedes por defecto.

- Cada bloque: estado (en captura / subido con fichas pendientes / completado) y conteo de fichas confirmadas vs. totales.
- Acceso a: lista de fichas pendientes de un lote (sección 5), gestión de clave de respuestas (sección 4), pantalla de "continuar lo de otro tutor" (sección 6), ranking en vivo (sección 8).
- `[ADMIN]` además: acceso a Gestión de accesos (sección 3), vista de observación de otras sedes (sección 7), log de auditoría (sección 9), exportación consolidada de la sede (sección 8).

## 3. `[ADMIN]` Gestión de accesos y sedes

**Pantallas (Épica 1):**

1. **Sedes** — crear una sede nueva para el evento (US-01).
2. **Invitar tutores** — ingresar correos + nombres para una sede; al confirmar, el sistema genera usuario/contraseña y envía el correo (US-02). Si un correo ya existe, se ofrece **reactivar** esa cuenta en vez de crear una nueva.
3. **Invitado del día** — crear usuario + contraseña manual directo para la sede activa, sin pasar por invitación por correo (US-03).
4. **Empleados / Colaboradores** `[ADMIN]` — lista de todas las personas que han ayudado alguna vez, con filtro de búsqueda por nombre (RF-09) y su historial de sedes/eventos (US-05). Distinto del log de auditoría (sección 9) — aquí se ve "en qué sedes estuvo", no "qué hizo".
5. Cierre de evento: las cuentas de tutor se desactivan automáticamente (RF-05); el admin puede marcar explícitamente cuáles mantener activas (US-04, RF-06) antes o al momento del cierre.

## 4. Clave de respuestas

**Pantalla:** formulario por curso+nivel+grado, 20 preguntas, selector A–E por pregunta (no por foto). Editable por tutor o admin (US-11, RF-37, RF-41).

- Prerrequisito mostrado aquí mismo: si un curso+nivel+grado no tiene clave cargada, el bloque correspondiente aparece bloqueado en el Home y en la app móvil (RF-15).
- **Corregir una clave ya usada** (fichas confirmadas existentes) — dos acciones separadas, claramente distintas en la UI:
  - **Caso A — "Corregir opción"**: cambia la respuesta correcta de una pregunta → dispara el recálculo automático de correctas/incorrectas de todas las fichas confirmadas de ese curso+nivel+grado, en cualquier sede (US-11, RF-39).
  - **Caso B — "Dar el punto a todos"**: no cambia la clave → suma +1 a todos los alumnos de ese curso+nivel+grado (US-11, RF-40).
- No aplica a Inicial (no tiene clave).

## 5. Lista de fichas pendientes de un lote

**Pantalla:** tabla/lista de fichas de un lote ya subido, con su estado: Libre / En revisión / Confirmada (9.11).

- Abrir una ficha libre → pasa a "En revisión" (bloqueada para otros) → entra a la pantalla de revisión (sección 5.1).
- Una ficha "en revisión" se libera sola a los ~15 min de inactividad (RF-33).

### 5.1 Revisión y corrección de una ficha

**Pantalla:** foto a un lado, datos extraídos al otro (US-12, RF-27).

- Campos de identificación con sugerencias de autocompletado (apellidos/colegios) cuando el dato no tiene confianza alta — una sola coincidencia clara se acepta con Enter; varias coincidencias muestran un dropdown navegable con flechas (RF-28).
- 20 preguntas, cada una con 5 círculos (A–E) + un cuadradito aparte para anular la pregunta completa si el alumno marcó más de una opción (US-13, RF-29). Blanco = no se marca nada.
- Para Inicial: pantalla reducida — solo identificación + el resultado de buenas/malas ya escrito a mano, sin las 20 preguntas (US-20).
- Botón "Confirmar" → pasa la ficha a estado Confirmada (RF-30).
- Botón "Marcar con observación" (manual) — o la ficha ya llega marcada así si el modelo reportó baja confianza general (RF-35).
- Botón "Editar foto" (disponible aquí y en cualquier pantalla donde se muestre la foto, incluso tras exportar) → abre el diálogo de la sección 5.2.

### 5.2 Editar foto — elegir dispositivo

**Diálogo:** dos opciones equivalentes (US-14, RF-31, RF-32):

- **"Editar desde web"** → formulario de corrección manual de campos, sin re-tomar foto.
- **"Editar desde móvil"** → genera el enlace/código para abrir la app Flutter en esa ficha puntual (ver `user-flows-mobile.md`, sección 6).

## 6. Continuar trabajo de otro tutor

**Pantalla** (visible solo dentro de la misma sede): lotes/fichas dejados a medias por otros tutores, con botón "Solicitar continuar" (US-15).

- Se rechaza si el lote todavía tiene fotos sin subir, o si la ficha sigue "en revisión" activa (RF-34) — mensaje explicando el motivo.
- Se acepta en cualquier otro caso → entra directo a la lista de fichas pendientes de ese lote (sección 5).

## 7. `[ADMIN]` Observación de otras sedes

**Pantalla de solo lectura:** avance de las demás sedes en paralelo (cuántas fichas lleva cada una, por bloque) — sin edición ni exportación posible desde aquí, y nunca mezclada con la sede activa del admin.

## 8. Ranking, diplomas y exportación

**Pantalla:** por bloque (sede+curso+nivel+grado).

- Botón "Marcar bloque como completado" (tutor o admin) → el backend calcula ranking + diplomas al vuelo, ordenado por puntaje con desempate por hora de finalización (US-16, RF-42).
- Ranking visible en vivo dentro de esta misma pantalla, sin depender del Excel — pensado para verse incluso desde el celular al anunciar ganadores (RF-43).
- Botón "Exportar" — alcance según rol:
  - **Tutor**: exporta solo lo que él mismo confirmó (US-17, RF-44).
  - **Admin**: exporta un bloque específico, o toda la sede activa en un solo Excel organizado por partes (US-18, RF-45) — nunca mezclado con otras sedes.
- El Excel sigue la plantilla exacta (banner, título, encabezados, freeze pane, columna de hora de finalización) — RF-46.

## 9. `[ADMIN]` Log de auditoría

**Pantalla:** tabla append-only de acciones del sistema (quién confirmó qué ficha, quién marcó un bloque como completado, etc.) — RF-12. Distinta de "Empleados" (sección 3.4): una registra "qué se hizo", la otra "en qué sedes estuvo cada persona".

---

## Matriz de pantallas

| Pantalla | Épica | Rol |
|---|---|---|
| Login | — | Tutor / Admin |
| Home | — | Tutor / Admin |
| Gestión de accesos y sedes | E1 | Admin |
| Empleados / Colaboradores | E1 | Admin |
| Clave de respuestas | E3 | Tutor / Admin |
| Lista de fichas pendientes | E4 | Tutor / Admin |
| Revisión y corrección de ficha | E4 | Tutor / Admin |
| Editar foto (elegir dispositivo) | E4 | Tutor / Admin |
| Continuar trabajo de otro tutor | E5 | Tutor / Admin |
| Observación de otras sedes | E5 | Admin |
| Ranking y exportación | E6 | Tutor / Admin |
| Log de auditoría | E7 | Admin |

## Fuera de alcance de este frontend (no construir aquí)

- Cámara en vivo para la captura inicial de un bloque completo — eso es exclusivamente la app Flutter (ver `user-flows-mobile.md`). Angular solo abre cámara en el caso puntual de "Editar desde móvil", y lo hace delegando a la app, no con `getUserMedia` propio (descartado por ahora, ver sección 10 del doc de negocio).

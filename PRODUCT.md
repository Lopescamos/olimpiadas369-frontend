# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Tutores:** voluntarios del evento, asignados a una sede. Revisan y confirman las fichas de examen
  ya fotografiadas, cargan o corrigen claves de respuestas, marcan bloques como completados, ven el
  ranking y exportan a Excel lo que trabajaron.
- **Administradores:** organizan el evento. Crean sedes y bloques, invitan o reactivan tutores, ven el
  avance de otras sedes en solo lectura, revisan la auditoría y exportan su sede.
- Escena real: el mismo día del concurso, dentro del colegio. Unos trabajan sentados en laptop
  (revisión larga de fichas), otros de pie con el celular (ranking, confirmar, ver avance). Ambos
  dispositivos son de primera clase.

## Product Purpose

Pasar las fichas en papel de un concurso escolar de Matemática y Comunicación (Inicial, Primaria y
Secundaria) a resultados confiables: cada ficha fotografiada se extrae con visión artificial, una
persona la revisa y confirma, y el sistema calcula puntajes, ranking por bloque y el Excel oficial.
El éxito es terminar el evento con resultados correctos, sin fichas contadas dos veces y sin
mezclar sedes.

## Positioning

La web no captura fotos (eso es la app móvil Flutter): es donde un equipo humano verifica y deja
oficial lo que la máquina extrajo, bloque por bloque (sede + curso + nivel + grado), con la clave de
respuestas corregible después y trazabilidad de quién confirmó qué.

## Operating Context

- Unidad de trabajo: el **bloque** (sede + curso + nivel + grado). Una ficha tiene 20 preguntas, opciones
  A-E, y estados extraída / en revisión / confirmada / con observación.
- Puntaje: correctas e incorrectas contra la clave del curso+nivel+grado; Inicial no tiene clave.
- Corrección de clave: "Corregir opción" (recalcula) o "Dar el punto a todos" (pregunta mal planteada).
- Ranking en vivo para anunciar ganadores en el momento, incluso desde el celular.
- Backend Spring con contrato en `C:\Users\lopez\dev\backend\docs\contrato-api.md`.

## Capabilities and Constraints

- Angular 21 standalone, zoneless, signals, Angular Material 21. Capas DDD por bounded context; las
  vistas solo usan `application` (lo comprueba `npm run capas`).
- Cambios visuales no deben alterar stores, casos de uso, APIs, guards ni rutas.
- Datos sensibles: DNI y celular de menores llegan censurados; nunca se muestran ni se comparan.
- Nunca se junta ni se cruza información entre sedes.
- Sin emojis en la interfaz. Textos en español (Perú).

## Brand Commitments

- Nombre: **Olimpiadas 369**. No existe logo ni colores oficiales: la identidad visual es libre.
- Tono confirmado: **institucional y serio**. Los resultados deben verse oficiales y confiables ante
  colegios y padres.
- Requisitos de interfaz explícitos y repetidos por el usuario (contexto de negocio, sección 6):
  "Interfaz profesional y minimalista", "Cero emojis — en ningún texto de la interfaz, incluyendo
  mensajes de confirmación/error", "Tipografía limpia, colores sobrios, íconos sutiles (no
  decorativos), diseño flat/moderno, buen uso de espacio en blanco".

## Evidence on Hand

- No hay logo, fotografías ni material gráfico del evento en el repositorio.
- Datos de prueba del backend local (tutor de prueba, sedes y bloques de ejemplo); no hay fichas reales
  y no deben subirse hasta calibrar la censura.

## Product Principles

1. Lo oficial se ve oficial: un puntaje confirmado debe leerse como resultado firme, no como borrador.
2. El estado manda: en cada pantalla se entiende de inmediato qué falta, qué está confirmado y qué espera.
3. Laptop y celular por igual: ninguna tarea queda rota o incómoda en una pantalla pequeña.
4. Una sede a la vez: la interfaz nunca sugiere mezclar datos entre sedes.
5. Errores imposibles antes que mensajes de error: confirmar, completar y corregir piden certeza.

## Accessibility & Inclusion

Uso en exteriores y aulas con luz variable: contraste alto y objetivos táctiles cómodos en celular.
No se estableció un estándar formal; WCAG 2.2 AA como piso razonable.

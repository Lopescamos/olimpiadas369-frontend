---
name: Olimpiadas 369
description: Web de revisión y resultados del concurso, sobria e institucional.
colors:
  ink: "#0f1f33"
  ink-hover: "#172a42"
  ink-active: "#22385a"
  ink-text: "#e6ecf4"
  ink-muted: "#9fb0c6"
  ground: "#f3f5f8"
  surface: "#ffffff"
  surface-alt: "#f7f8fa"
  border: "#dce1e8"
  border-soft: "#e9ecf1"
  text: "#172133"
  text-muted: "#556073"
  primary: "#1f4e8c"
  primary-dark: "#173d6e"
  primary-soft: "#e6edf7"
  success: "#1b6b48"
  success-soft: "#e3f1ea"
  warning: "#8a5a0b"
  warning-soft: "#f8efdc"
  danger: "#a3302b"
  danger-soft: "#f8e6e4"
typography:
  headline:
    fontFamily: "Public Sans, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "24px"
    fontWeight: 650
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Public Sans, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: "Public Sans, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  body-small:
    fontFamily: "Public Sans, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Public Sans, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "12.5px"
    fontWeight: 600
    lineHeight: 1.4
  score:
    fontFamily: "Public Sans, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "32px"
    fontWeight: 700
    lineHeight: 1.1
    fontFeature: "tnum"
rounded:
  sm: "6px"
  md: "8px"
  lg: "10px"
  full: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "16px"
  "4": "24px"
  "5": "32px"
  "6": "48px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.sm}"
    height: "40px"
    padding: "0 16px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    rounded: "{rounded.sm}"
    height: "40px"
    padding: "0 16px"
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.surface}"
    rounded: "{rounded.sm}"
    height: "40px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "24px"
  list-row:
    backgroundColor: "{colors.surface}"
    padding: "14px 24px"
  tag-neutral:
    backgroundColor: "#eef1f5"
    textColor: "#45505f"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
  tag-in-progress:
    backgroundColor: "{colors.warning-soft}"
    textColor: "{colors.warning}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
  tag-done:
    backgroundColor: "{colors.success-soft}"
    textColor: "{colors.success}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
  nav-item:
    textColor: "#c9d4e2"
    rounded: "{rounded.sm}"
    height: "40px"
    padding: "0 12px"
  nav-item-active:
    backgroundColor: "{colors.ink-active}"
    textColor: "{colors.surface}"
    rounded: "{rounded.sm}"
    height: "40px"
  answer-bubble:
    backgroundColor: "{colors.surface}"
    textColor: "#4c5667"
    rounded: "{rounded.full}"
    size: "34px"
  answer-bubble-marked:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    rounded: "{rounded.full}"
    size: "34px"
---

# Design System: Olimpiadas 369

## Overview

**Creative North Star: "El acta oficial"**

La web es el lugar donde una ficha en papel se vuelve un resultado firme. Todo el sistema está pensado para que lo confirmado se lea como oficial y lo pendiente se vea pendiente, sin adornos que distraigan a un equipo que trabaja contra el reloj el día del concurso, en laptop o de pie con el celular.

La identidad sale de un solo objeto que todos conocen: la burbuja de la hoja de respuestas. Tres burbujas son la marca, cinco burbujas A-E son el selector de la clave, y una burbuja vacía, media o llena dice el estado de cada bloque y cada ficha. Lo demás es una herramienta de trabajo sobria: un riel de tinta azul pizarra, un fondo gris frío, superficies blancas con borde fino y un único azul institucional para actuar.

La densidad es de oficina: filas tipo acta dentro de una sola superficie, tablas con cifras tabulares y encabezados de página que dicen dónde estás y qué hacer. Nada de rejillas de tarjetas iguales ni de cifras de vitrina.

**Key Characteristics:**
- Riel lateral de tinta con navegación agrupada en Trabajo y Administración.
- Sede activa siempre visible en la barra superior: una sede a la vez.
- Burbuja de hoja de respuestas como marca, selector y estado.
- Filas tipo acta y tablas en una sola superficie con borde, sin sombras.
- Public Sans en toda la interfaz, cifras tabulares en puntajes y conteos.

## Colors

Neutros fríos con un solo acento azul institucional; el color de estado aparece únicamente donde significa algo.

### Primary
- **Azul institucional** (primary): botones principales, enlaces, foco y selección. Su versión oscura (primary-dark) es el hover de los enlaces; la versión suave (primary-soft) tiñe notas informativas y el avatar.

### Neutral
- **Tinta azul pizarra** (ink): fondo del riel lateral, banda de marca del login, bloque del puntaje y burbujas marcadas. Sus variantes ink-hover e ink-active marcan hover y elemento activo del riel; ink-text e ink-muted son el texto sobre tinta.
- **Gris frío de fondo** (ground): campo de toda la aplicación detrás de las superficies.
- **Blanco** (surface) y **gris de apoyo** (surface-alt): tarjetas, listas, tablas; el gris de apoyo va en cabeceras de tabla, pies de formulario y hover de filas.
- **Líneas** (border, border-soft): borde de superficies y separadores entre filas.
- **Texto** (text) y **texto secundario** (text-muted): contenido y contexto; el secundario nunca baja de 4,5:1 sobre blanco ni sobre el fondo.

### Estados
- **Verde de confirmado** (success / success-soft): completado, confirmado, activo.
- **Ámbar de en curso** (warning / warning-soft): en curso, en revisión, provisional, avisos.
- **Rojo de riesgo** (danger / danger-soft): errores y acciones que no se deshacen.

### Named Rules
**The One Accent Rule.** El azul institucional es el único color para actuar. Los estados no se usan como decoración: verde, ámbar y rojo aparecen solo junto a lo que describen.

**The Ink Anchor Rule.** La tinta marca lo que es firme u orienta: el riel, la marca, el puntaje y la respuesta marcada. No se usa como fondo de contenido corriente.

## Typography

**Body Font:** Public Sans (servida desde el propio sitio, fuente variable; respaldo system-ui)

**Character:** una sans institucional de oficina pública: neutra, legible a tamaño chico y con cifras tabulares firmes para puntajes. Una sola familia para todo.

### Hierarchy
- **Headline** (650, 24px, 1.25; 21px en celular): título de cada pantalla, en el encabezado de página.
- **Title** (600, 16px, 1.35): títulos de sección y de tarjeta, nombres en filas.
- **Body** (400, 15px, 1.5): texto general. **Body small** (14px) para contexto bajo títulos y notas.
- **Label** (600, 12.5px): etiquetas de estado; 13px para cabeceras de tabla.
- **Score** (700, 32px, 1.1, tabular): el puntaje de la ficha en revisión; 26px en celular.

### Named Rules
**The Tabular Figures Rule.** Toda cifra que se compara (puntajes, conteos, puestos, fechas en tablas) usa cifras tabulares.

**The No Tracking Rule.** El cuerpo y las etiquetas van sin espaciado extra entre letras; solo el título lleva -0,015em.

## Layout

Página con ancho máximo de 1200px y márgenes de 24px (16px en celular). Cada pantalla abre con un encabezado: título, una línea de contexto y la acción principal a la derecha, cerrado por una línea fina. Debajo, el contenido en filas tipo acta o tablas dentro de una sola superficie.

Ritmo de espacios en pasos de 4, 8, 16, 24, 32 y 48px; más aire arriba de un título que debajo.

Comportamiento por ancho: el riel lateral se abre fijo desde 769px y pasa a cajón en celular; las tablas muestran solo sus columnas clave por debajo de 600px, con el dato secundario apilado bajo el principal; la revisión pone foto y datos lado a lado desde 981px y apila la foto arriba en pantallas menores; las acciones de bloque se alinean en una columna fija desde 1100px.

## Elevation & Depth

Sistema plano. La profundidad se da con borde fino y tono de superficie, no con sombras. Solo lo que flota sobre la página lleva sombra: menús, listas desplegables y diálogos.

### Shadow Vocabulary
- **Flotante** (`box-shadow: 0 8px 24px rgba(15, 31, 51, 0.14), 0 2px 6px rgba(15, 31, 51, 0.08)`): menús y listas desplegables.
- **Diálogo** (`box-shadow: 0 24px 48px rgba(15, 31, 51, 0.18), 0 4px 12px rgba(15, 31, 51, 0.08)`): diálogos de confirmación y formularios.

### Named Rules
**The Flat At Rest Rule.** Las superficies quietas no tienen sombra. Si algo necesita destacarse, cambia su borde o su tono.

## Shapes

Esquinas suaves y contenidas: 6px en botones y campos, 8px en tarjetas y listas, 10px en diálogos. Las etiquetas de estado, la sede activa y los selectores de ficha son píldoras. La burbuja es un círculo exacto: 34px en el selector A-E (40px en pantallas táctiles), 30px en los puestos del ranking, 8 a 10px dentro de las etiquetas.

## Components

### Buttons
- **Shape:** esquinas de 6px, alto de 40px, texto en 600.
- **Primary:** fondo azul institucional y texto blanco; una sola acción principal por zona.
- **Secondary:** borde gris (#c9d0da) y texto azul, para la acción importante que no es la principal (Revisar fichas, Reemplazar foto, Exportar a Excel).
- **Text:** acciones menores en filas (Ranking, Marcar completado, Ver).
- **Danger:** fondo rojo de riesgo solo en confirmaciones que no se deshacen.

### Etiquetas de estado
- **Style:** píldora con una burbuja de 8px al inicio y el estado en texto: burbuja vacía en gris para pendiente o libre, media en ámbar para en curso o en revisión, llena en verde para completado, confirmado o activo, llena en rojo para error.

### Cards / Containers
- **Corner Style:** 8px.
- **Background:** blanco sobre el gris frío de fondo.
- **Shadow Strategy:** ninguna (ver Elevation & Depth).
- **Border:** 1px en el color de líneas.
- **Internal Padding:** 24px (16px en celular); las tablas y listas van sin relleno, de borde a borde.

### Filas tipo acta
Lista dentro de una sola superficie con separadores finos: título en 600, detalle de 13px debajo, cifra tabular a la derecha, etiqueta de estado y una flecha cuando la fila entera abre algo.

### Inputs / Fields
- **Style:** contorno de 1px, esquinas de 6px, sin espacio reservado debajo del campo.
- **Focus:** el contorno pasa al azul institucional.

### Navigation
Riel de tinta de 256px: marca arriba, etiquetas de grupo de 12px en gris azulado, enlaces de 40px con ícono de 20px. Hover con un tono más claro de tinta; activo con fondo ink-active, texto blanco e ícono relleno. En celular el riel es un cajón que se cierra al navegar. La barra superior blanca muestra la sede activa como píldora enlazada a Sedes y el menú del usuario con su inicial.

### Hoja de respuestas (componente firma)
Cada pregunta es un número de 14px seguido de cinco burbujas A-E. Marcar una opción la rellena de tinta con texto blanco; en solo lectura la marcada conserva su relleno y las demás se atenúan. En escritorio la hoja se lee como el papel: 1-10 en la primera columna, 11-20 en la segunda.

## Do's and Don'ts

### Do:
- **Do** usar la burbuja vacía, media o llena para todo estado de avance, con su texto al lado.
- **Do** mostrar la sede activa en la barra superior de toda pantalla interna.
- **Do** abrir cada pantalla con título, una línea de contexto y la acción principal a la derecha.
- **Do** poner las listas en filas tipo acta dentro de una sola superficie con borde.
- **Do** usar cifras tabulares en puntajes, conteos y puestos.
- **Do** mantener las transiciones en 150ms, solo para estados (hover, foco, selección), y anularlas con prefers-reduced-motion.

### Don't:
- **Don't** usar emojis en ningún texto de la interfaz, tampoco en mensajes de confirmación o error.
- **Don't** usar íconos decorativos: cada ícono acompaña una acción, un estado o la navegación.
- **Don't** armar pantallas con rejillas de tarjetas iguales ni con cifras grandes de vitrina.
- **Don't** agregar sombras a superficies quietas ni colores fuera de la paleta.
- **Don't** mezclar en una misma vista datos de dos sedes.

---
version: 1
slug: "src-app"
primary_target: "src/app"
related_targets: []
---

## Scope

Toda la web Angular (shell, login, inicio, sedes, bloques, claves, revisión, ranking, exportación, usuarios, invitar, otras sedes, auditoría, subir fotos, diálogos). Mode: Operate. Solo visual: stores, casos de uso, APIs, guards y rutas no cambian. Construcción sin maqueta (no hay generación de imágenes en este equipo).

## Direction contract

THESIS: La web es el acta oficial del concurso: cada resultado confirmado se lee como firme. Rechaza el panel genérico de tarjetas grises con iconos de colores y métricas gigantes.

OWN-WORLD: Tinta azul pizarra profunda (#0F1F33) en el riel lateral; fondo gris frío #F3F5F8, superficies blancas, líneas #DCE1E8; un solo acento azul institucional #1F4E8C para acciones y selección; estados sobrios (verde #1B6B48, ámbar #8A5A0B, rojo #A3302B) solo donde significan algo. Public Sans en toda la interfaz, cifras tabulares. Esquinas 6 px, sin sombras salvo menús y diálogos. Firma: la burbuja de la hoja de respuestas (círculo A-E) usada como marca, como selector de opciones y como indicador de estado (vacía = pendiente, media = en curso, llena = confirmada/completada).

STORY: El tutor entra, ve sus bloques con el estado en burbuja y su avance, abre la revisión, compara foto y datos lado a lado y confirma. El administrador, además, gestiona sedes, usuarios y observa otras sedes sin mezclar datos.

FIRST VIEWPORT: Riel de tinta a la izquierda (marca de burbujas + nombre, navegación agrupada Trabajo / Administración). Barra superior blanca con la sede activa siempre visible (enlace para cambiarla) y el usuario; el título de la pantalla vive en el encabezado de página para no repetirlo (adaptación: principio 4 de PRODUCT.md, "Una sede a la vez", exige ver la sede también en celular). Contenido: encabezado con título 24 px, contexto en una línea y la acción primaria a la derecha; debajo, listas en filas tipo acta (no rejilla de tarjetas iguales). En celular el riel pasa a cajón y las tablas muestran solo las columnas clave, con el dato secundario apilado bajo el principal.

SIGNATURE INTERACTION: marcar una opción A-E rellena la burbuja de tinta, igual que en la hoja física; los estados de bloques y fichas usan la misma burbuja vacía, media o llena.

MOTION: transiciones de color y fondo de 150 ms con salida suave, solo para estado (hover, foco, selección); sin coreografías de entrada; se anulan con prefers-reduced-motion.

FORM: Extensión institucional sobria fijada por el usuario. Mundo (contexto de negocio, sección 6): "Interfaz profesional y minimalista", "Tipografía limpia, colores sobrios, íconos sutiles (no decorativos), diseño flat/moderno, buen uso de espacio en blanco". Experiencia de primera pantalla (sección 7): "pantalla de revisión humana (foto + datos extraídos + respuesta calculada, lado a lado), accesible desde laptop o celular". seed: none (pinned)

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

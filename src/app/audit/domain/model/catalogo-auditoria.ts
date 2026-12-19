/** El backend registra el nombre del comando ejecutado; aquí se traduce para mostrarlo. */
const ACCIONES: Record<string, string> = {
  AplicarClaveCorreccionCommand: 'Corrigió una clave',
  AssignUsuarioToSedeCommand: 'Asignó una sede',
  CompletarBloqueCommand: 'Completó un bloque',
  ConfirmarRegistroCommand: 'Confirmó una ficha',
  CreateBloqueCommand: 'Creó un bloque',
  CreateClaveRespuestasCommand: 'Creó una clave',
  CreateLoteCommand: 'Abrió un lote',
  CreateSedeCommand: 'Creó una sede',
  CreateUsuarioCommand: 'Invitó a un usuario',
  DeactivateUsuarioCommand: 'Desactivó a un usuario',
  ExportarRegistrosBloqueCommand: 'Exportó un bloque',
  LoginCommand: 'Inició sesión',
  ProcesarImagenCommand: 'Procesó una foto',
  ReactivateUsuarioCommand: 'Reactivó a un usuario',
  ReplaceImagenCommand: 'Reemplazó una foto',
  ReprocesarRegistroCommand: 'Reprocesó una ficha',
  SeedAdminInicialCommand: 'Creó el administrador inicial',
  TomarRegistroEnRevisionCommand: 'Tomó una ficha',
  UpdateUsuarioCommand: 'Editó a un usuario',
  UploadImagenCommand: 'Subió una foto',
};

export function etiquetaAccion(accion: string): string {
  return ACCIONES[accion] ?? accion;
}

/**
 * Entidades que se pueden consultar por número. Falta `Imagen` a propósito: al procesar una foto,
 * el backend guarda bajo esa entidad el número de la ficha y no el de la imagen.
 */
export const ENTIDADES = [
  { valor: 'Bloque', etiqueta: 'Bloque' },
  { valor: 'Registro', etiqueta: 'Ficha confirmada' },
  { valor: 'RegistroEnRevision', etiqueta: 'Ficha tomada' },
  { valor: 'Lote', etiqueta: 'Lote' },
  { valor: 'ClaveRespuestas', etiqueta: 'Clave de respuestas' },
  { valor: 'ClaveCorreccion', etiqueta: 'Corrección de clave' },
  { valor: 'Sede', etiqueta: 'Sede' },
  { valor: 'Usuario', etiqueta: 'Usuario' },
];

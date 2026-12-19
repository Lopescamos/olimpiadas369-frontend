export enum EstadoRegistro {
  Extraido = 'EXTRAIDO',
  EnRevision = 'EN_REVISION',
  ConObservacion = 'CON_OBSERVACION',
  Confirmado = 'CONFIRMADO',
}

export const ESTADO_REGISTRO_LABEL: Record<EstadoRegistro, string> = {
  [EstadoRegistro.Extraido]: 'Sin revisar',
  [EstadoRegistro.EnRevision]: 'En revisión',
  [EstadoRegistro.ConObservacion]: 'Con observación',
  [EstadoRegistro.Confirmado]: 'Confirmada',
};

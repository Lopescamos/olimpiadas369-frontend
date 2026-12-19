export interface DetalleResource {
  numeroPregunta: number;
  opcionCorrecta: string;
}

export interface ClaveRespuestasResource {
  id: number;
  curso: string;
  nivel: string;
  grado: string;
  version: number;
  detalles: DetalleResource[];
}

export interface CorreccionClaveResource {
  id: number;
  tipo: string;
  numeroPregunta: number;
  opcionAnterior?: string;
  opcionNueva?: string;
  motivo?: string;
  aplicadoPorId?: number;
  fichasRecalculadas?: number;
}

export interface CorregirClaveRequest {
  numeroPregunta: number;
  opcionNueva: string;
  motivo?: string;
}

export interface InvalidarPreguntaRequest {
  numeroPregunta: number;
  motivo?: string;
}

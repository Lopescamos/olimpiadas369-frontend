/** Los campos opcionales no llegan cuando son null. */
export interface RegistroResource {
  id: number;
  loteId: number;
  bloqueId: number;
  imagenId: number;
  nombre?: string;
  apellidos?: string;
  colegioId?: number;
  colegioTextoExtraido?: string;
  correctas?: number;
  incorrectas?: number;
  anuladas?: number;
  blancos?: number;
  puntaje?: number;
  estado: string;
  tieneObservacion?: boolean;
  confianzaPromedio?: number;
  confirmadoPorId?: number;
  confirmadoAt?: string;
}

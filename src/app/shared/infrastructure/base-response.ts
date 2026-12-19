export interface BaseResource {
  id: number | string;
}

export interface BaseResponse {
  // Las respuestas colectivas del backend pueden venir como { items: [...] } o como arreglo pelado.
  // Los assemblers de cada contexto se encargan de normalizar.
}

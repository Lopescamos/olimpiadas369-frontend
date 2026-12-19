/** Error de la API ya normalizado: es lo único que ven `application` y `presentation`. */
export class ApiError extends Error {
  constructor(
    /** Estado HTTP; 0 si no hubo respuesta del servidor. */
    readonly status: number,
    /** `code` del contrato (ej. `BLOQUE_CONFLICT`), o null si la respuesta no lo trae. */
    readonly code: string | null,
    readonly details: string | null = null,
  ) {
    super(code ?? `HTTP ${status}`);
    this.name = 'ApiError';
  }
}

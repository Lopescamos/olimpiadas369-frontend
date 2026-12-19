/** Identidad mínima compartida por entidades de dominio en cualquier bounded context. */
export interface BaseEntity {
  id: number | string;
}

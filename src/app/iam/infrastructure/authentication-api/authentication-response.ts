export interface LoginRequest {
  correo: string;
  clave: string;
}

export interface TokenResource {
  token: string;
  tipo?: string; // "Bearer"
  usuarioId: number;
  nombre: string;
  correo: string;
  rol: string;
}

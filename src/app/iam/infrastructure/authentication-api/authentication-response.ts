export interface LoginRequest {
  correo: string;
  password: string;
}

export interface TokenResource {
  token: string;
  tokenType: string;
}

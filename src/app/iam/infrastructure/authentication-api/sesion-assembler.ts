import { Rol } from '../../domain/model/rol.enum';
import { Sesion } from '../../domain/model/sesion';

interface TokenPayload {
  sub: string;
  correo: string;
  rol: string;
  exp: number;
}

/** Lee los datos del JWT (ADR-011). Solo informa a la web: quien valida el token es el backend. */
export function toSesionFromToken(token: string): Sesion | null {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const payload = JSON.parse(new TextDecoder().decode(bytes)) as TokenPayload;
    const usuarioId = Number(payload.sub);
    const rol = Object.values(Rol).find((r) => r === payload.rol);
    if (!Number.isInteger(usuarioId) || !rol || !payload.exp) return null;
    return new Sesion(usuarioId, payload.correo, rol, new Date(payload.exp * 1000));
  } catch {
    return null;
  }
}

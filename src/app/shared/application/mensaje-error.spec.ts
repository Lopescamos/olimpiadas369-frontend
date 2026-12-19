import { ApiError } from '../domain/model/api-error';
import { mensajeDeError } from './mensaje-error';

describe('mensajeDeError', () => {
  it('prefiere el mensaje propio de la operación', () => {
    const error = new ApiError(409, 'BLOQUE_CONFLICT');
    expect(mensajeDeError(error, 'x', { BLOQUE_CONFLICT: 'Ese bloque ya existe.' })).toBe(
      'Ese bloque ya existe.',
    );
  });

  it('distingue servidor sin respuesta, falta de permiso y error interno', () => {
    expect(mensajeDeError(new ApiError(0, null), 'x')).toContain('No hay conexión');
    expect(mensajeDeError(new ApiError(403, 'FORBIDDEN'), 'x')).toContain('permiso');
    expect(mensajeDeError(new ApiError(500, 'UNEXPECTED_ERROR'), 'x')).toContain('servidor');
  });

  it('usa el mensaje por defecto si no reconoce el error', () => {
    expect(mensajeDeError(new Error('otro'), 'No se pudo guardar.')).toBe('No se pudo guardar.');
  });
});

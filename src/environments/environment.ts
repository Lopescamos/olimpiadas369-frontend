export const environment = {
  production: false,
  // Debe coincidir con SERVER_PORT en el .env del backend.
  apiBaseUrl: 'http://localhost:8081',
  /**
   * La captura es de la app móvil. Mientras no exista, la web permite subir fotos en desarrollo
   * para poder probar la revisión. En producción queda oculta.
   */
  subidaDeFotos: true,
  endpoints: {
    authentication: '/api/v1/auth',
    usuarios: '/api/v1/usuarios',
    sedes: '/api/v1/sedes',
    bloques: '/api/v1/bloques',
    lotes: '/api/v1/lotes',
    registros: '/api/v1/registros',
    clavesRespuestas: '/api/v1/claves',
    imagenes: '/api/v1/imagenes',
    vision: '/api/v1/vision',
    exportacion: '/api/v1/exportacion',
    auditoria: '/api/v1/auditoria',
  },
};

// Configuración de conexión dinámica (Localhost vs Producción en la Web)

export const SERVER_URL =
  typeof window !== 'undefined' &&
  window.location.hostname === 'localhost' &&
  window.location.port === '3000'
    ? 'http://localhost:3001'
    : (typeof window !== 'undefined' ? window.location.origin : '');

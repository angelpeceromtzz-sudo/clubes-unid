const RUTAS_AUTENTICACION_SIN_SESION = [
  '/auth/login-local',
  '/auth/login-microsoft',
  '/auth/otp/solicitar',
  '/auth/otp/verificar',
];

export function motivoAvisoConexion({ status, token, endpoint = '', data } = {}) {
  if (status === 0) return 'offline';
  if (status !== 401 || !token || data?.requiere_nombre === true) return null;

  const ruta = endpoint.split('?')[0];
  if (RUTAS_AUTENTICACION_SIN_SESION.includes(ruta)) return null;

  return 'sesion';
}

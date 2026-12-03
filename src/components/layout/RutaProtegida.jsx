/* Componente de protección de rutas. Redirige a "/" si el usuario no está autenticado o no tiene el rol requerido. */
import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAutenticacion } from '../../contexts/AuthContext';
import { useEstadoOnboarding } from '../../hooks/useEstadoOnboarding';

export function RutaProtegida({ children, requiereAdmin = false, requiereAdminOCoordinacion = false, requiereCoordinacion = false, requierePresidente = false, requiereRectoria = false, requiereResponsableMural = false, requiereAlumno = false }) {
  const { estaAutenticado, authReady, esAdmin, esCoordinacion, esLiderClub, esRectoria, esResponsableMural, usuario } = useAutenticacion();
  const { estado: estadoOnboarding } = useEstadoOnboarding(usuario);
  const [sinConexion, setSinConexion] = useState(() => (
    typeof navigator !== 'undefined' && navigator.onLine === false
  ));

  useEffect(() => {
    const detenerRedireccion = () => setSinConexion(true);
    window.addEventListener('offline', detenerRedireccion);
    window.addEventListener('clubsunid:sin-conexion', detenerRedireccion);
    return () => {
      window.removeEventListener('offline', detenerRedireccion);
      window.removeEventListener('clubsunid:sin-conexion', detenerRedireccion);
    };
  }, []);

  // Mantén la URL actual durante la inicialización de autenticación o mientras
  // no hay red. La tarjeta global bloquea la pantalla y permite reintentar.
  if (sinConexion || (!authReady && !estaAutenticado)) return null;

  if (!estaAutenticado) {
    return <Navigate to="/campus/campeche/portal" replace />;
  }

  if (requiereAlumno && usuario?.id_rol !== 1) {
    return <Navigate to="/campus/campeche/portal" replace />;
  }

  if (usuario?.id_rol === 1 && estadoOnboarding === 'pendiente') {
    return <Navigate to="/campus/campeche/portal" replace />;
  }

  if (requiereAdmin && !esAdmin) {
    return <Navigate to="/campus/campeche/portal" replace />;
  }

  if (requiereAdminOCoordinacion && !(esAdmin || esCoordinacion)) {
    return <Navigate to="/campus/campeche/portal" replace />;
  }

  if (requiereCoordinacion && !esCoordinacion) {
    return <Navigate to="/campus/campeche/portal" replace />;
  }

  if (requierePresidente && !esLiderClub) {
    return <Navigate to="/campus/campeche/portal" replace />;
  }

  if (requiereRectoria && !esRectoria) {
    return <Navigate to="/campus/campeche/portal" replace />;
  }

  if (requiereResponsableMural && !esResponsableMural) {
    return <Navigate to="/campus/campeche/portal" replace />;
  }

  return children;
}

import { useAutenticacion } from '../contexts/AuthContext';
import { useActividadRecurso } from './useActividadRecurso';
import { actividadService } from '../services/actividad.service';

// Una sola lectura de reacciones para el detalle del club: la fila de pills
// (mobile) y el bloque completo (desktop) comparten la misma fuente.
export function useReaccionesClub(club, onLoginClick) {
  const { usuario, authReady } = useAutenticacion();
  const idClub = club?.id_club;
  const identidad = usuario?.id_usuario || usuario?.id || 'invitado';
  const publicas = useActividadRecurso(idClub ? `/clubes/${idClub}/galeria` : null, 'publico', true);
  const mias = useActividadRecurso(usuario && idClub ? `/clubes/${idClub}/mi-reaccion` : null, identidad);

  return {
    etiqueta: 'Reacciones del club',
    totales: publicas.datos?.reacciones || [],
    reaccion: mias.datos?.reaccion || null,
    autenticado: Boolean(usuario),
    cargando: !authReady || Boolean(usuario && mias.cargando),
    errorCarga: publicas.error || mias.error,
    onRecargar: () => { publicas.recargar(); mias.recargar(); },
    guardarReaccion: (reaccion) => actividadService.reaccionarClub(idClub, reaccion),
    onLoginClick,
    fotos: publicas.datos?.fotos || [],
    cargandoGaleria: publicas.cargando,
    errorGaleria: publicas.error,
    recargarGaleria: publicas.recargar,
  };
}

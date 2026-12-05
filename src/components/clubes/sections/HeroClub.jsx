import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icono } from '../../ui/Icono';
import { clasesBadge } from '../../../constants/colores';
import { obtenerUrlImagen } from '../../../utils/imagen';
import { api } from '../../../services/api';
import { ReaccionesCatalogo } from '../../actividades/ReaccionesCatalogo';

export function HeroClub({
  club, modoOscuro, onBotonClick, botonTexto, estaAutenticado, esAdmin,
  tieneInscripcionActiva, deshabilitado, convocatoriaCerrada = false,
  rutaOrigen, onLoginClick, reacciones,
}) {
  const claseTextoCategoria = clasesBadge(club.categoria, modoOscuro)
    .split(' ')
    .find((clase) => clase.startsWith('text-'));
  const esProximamente = club.id_estatus_club === 2;
  const esInactivo = club.id_estatus_club === 3;
  const estado = !esProximamente && !esInactivo ? club.estado_calculado : null;
  const imagen = obtenerUrlImagen(club.imagen_portada || club.imagen);
  const [suscrito, setSuscrito] = useState(false);
  const [mensajeAccion, setMensajeAccion] = useState('');

  const c = {
    bg: modoOscuro ? 'bg-[#0e162c]' : 'bg-white',
    text: modoOscuro ? 'text-slate-300' : 'text-slate-600',
    title: modoOscuro ? 'text-white' : 'text-slate-900',
  };

  useEffect(() => {
    if (!estaAutenticado || !club?.id_club) return undefined;
    let activo = true;
    api.getClubesConvocatorias()
      .then((datos) => {
        if (activo) setSuscrito((datos?.clubes || []).includes(club.id_club));
      })
      .catch(() => {});
    return () => { activo = false; };
  }, [estaAutenticado, club?.id_club]);

  async function compartir() {
    const enlace = window.location.href;
    const datos = { title: club.nombre_club, text: `Conoce ${club.nombre_club} en Clubs UNID`, url: enlace };
    try {
      if (navigator.share) {
        await navigator.share(datos);
      } else {
        await navigator.clipboard.writeText(enlace);
        setMensajeAccion('Enlace copiado.');
      }
    } catch (err) {
      if (err?.name !== 'AbortError') setMensajeAccion('No se pudo compartir el enlace.');
    }
  }

  async function alternarSuscripcion() {
    if (!estaAutenticado) {
      onLoginClick?.();
      return;
    }
    try {
      if (suscrito) {
        await api.quitarClubConvocatorias(club.id_club);
        setSuscrito(false);
        setMensajeAccion('Ya no recibirás avisos de este club.');
      } else {
        await api.suscribirClubConvocatorias(club.id_club);
        setSuscrito(true);
        setMensajeAccion('Recibirás los avisos de convocatoria de este club.');
      }
    } catch (err) {
      setMensajeAccion(err?.message || 'No se pudo actualizar tu suscripción.');
    }
  }

  const identidad = (
    <>
      <h1 className={`text-3xl md:text-4xl font-black leading-tight ${c.title}`}>
        {club.nombre_club}
      </h1>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className={`text-[10px] uppercase tracking-widest font-bold px-2 py-0.5 rounded-full border border-transparent ${claseTextoCategoria}`}>
          {club.categoria}
        </span>
        {esProximamente && (
          <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest font-bold px-2 py-0.5 rounded-full border text-slate-400 border-slate-400/30 bg-slate-400/10">
            <Icono nombre="clock" strokeWidth={2} className="h-3 w-3" />
            Próximamente
          </span>
        )}
        {esInactivo && (
          <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest font-bold px-2 py-0.5 rounded-full border text-red-400 border-red-400/30 bg-red-400/10">
            <Icono nombre="x-circle" strokeWidth={2} className="h-3 w-3" />
            Inactivo
          </span>
        )}
        {!esProximamente && !esInactivo && !deshabilitado && estado === 'abierto' && (
          <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest font-bold px-2 py-0.5 rounded-full border bg-emerald-500/10 border-emerald-500/30 text-emerald-400">
            <Icono nombre="check-circle" strokeWidth={2} className="h-3 w-3" />
            Convocatoria abierta
          </span>
        )}
        {!esProximamente && !esInactivo && !deshabilitado && estado === 'proximo' && (
          <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest font-bold px-2 py-0.5 rounded-full border bg-amber-500/10 border-amber-500/30 text-amber-400">
            <Icono nombre="clock" strokeWidth={2} className="h-3 w-3" />
            Abre pronto
          </span>
        )}
        {!esProximamente && !esInactivo && !deshabilitado && (estado === 'lleno' || estado === 'cerrado') && (
          <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest font-bold px-2 py-0.5 rounded-full border bg-red-500/10 border-red-500/30 text-red-400">
            <Icono nombre="lock" strokeWidth={2} className="h-3 w-3" />
            {estado === 'lleno' ? 'Cupo lleno' : 'Convocatoria cerrada'}
          </span>
        )}
      </div>
    </>
  );

  const clasePill = `inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold transition cursor-pointer ${
    modoOscuro ? 'border-slate-600 bg-slate-800 text-slate-200' : 'border-slate-200 bg-white text-slate-700'
  } hover:border-amber-400 hover:text-amber-600`;

  return (
    <div className={`rounded-2xl overflow-hidden border ${modoOscuro ? 'border-slate-800' : 'border-slate-200'}`}>
      <div className={`grid grid-cols-1 ${imagen ? 'md:grid-cols-2' : ''} ${c.bg}`}>
        {/* Mobile: nombre y categoría van antes de la portada. */}
        <div className="order-1 md:hidden p-6 pb-0">{identidad}</div>
        {imagen && (
          <div className="order-2 md:order-1 overflow-hidden h-64 md:h-[460px] md:self-start">
            <img draggable={false}
              src={imagen}
              alt={club.nombre_club}
              className={`w-full h-full object-cover ${esProximamente ? 'opacity-60' : ''}`}
            />
          </div>
        )}
        <div className="order-3 md:order-2 p-6 pt-4 md:p-8 flex flex-col justify-center">
          <div className="hidden md:block mb-3">{identidad}</div>
          <p className={`text-base leading-relaxed mb-6 ${c.text}`}>
            {club.descripcion}
          </p>
          <div className="hidden md:block mb-8">
            <p className={`text-xs font-bold uppercase tracking-wider mb-2 ${c.title}`}>
              ¿Qué aprenderás?
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {['Trabajo en equipo y liderazgo', 'Gestión de proyectos',
                'Comunicación efectiva', 'Resolución de problemas',
                'Pensamiento crítico', 'Creatividad e innovación'].map((hab, i) => (
                <li key={i} className="flex items-center gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${modoOscuro ? 'bg-amber-400' : 'bg-amber-500'}`} />
                  <span className={`text-xs ${c.text}`}>{hab}</span>
                </li>
              ))}
            </ul>
          </div>
          {botonTexto && (
            <button
              onClick={onBotonClick}
              className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all duration-300 ${
                !estaAutenticado
                  ? 'bg-slate-600 text-slate-300 hover:bg-slate-500 cursor-pointer'
                  : deshabilitado || esAdmin || tieneInscripcionActiva
                    ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                    : 'bg-amber-500 hover:bg-amber-400 text-black cursor-pointer'
              }`}
            >
              {botonTexto}
            </button>
          )}
          {convocatoriaCerrada && (
            <Link
              to="/preguntas-frecuentes#faq-convocatorias"
              state={{ rutaOrigen }}
              className={`mt-3 self-start max-w-md text-sm font-semibold underline underline-offset-4 transition ${modoOscuro ? 'text-amber-400 hover:text-amber-300' : 'text-amber-700 hover:text-amber-800'}`}
            >
              ¿Cuándo abre la convocatoria?
            </Link>
          )}
          <div className="mt-5 md:hidden flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-1">
              {reacciones && <ReaccionesCatalogo {...reacciones} compacto tipos={['clap']} />}
              <button type="button" onClick={compartir} className={clasePill}>
                <Icono nombre="share" strokeWidth={2} className="h-4 w-4" />
                Compartir
              </button>
              <button
                type="button"
                onClick={alternarSuscripcion}
                aria-pressed={suscrito}
                className={`${clasePill} ${suscrito ? (modoOscuro ? 'border-amber-400 text-amber-300 bg-amber-500/10' : 'border-amber-500 text-amber-700 bg-amber-50') : ''}`}
              >
                <Icono nombre="bell" strokeWidth={2} className="h-4 w-4" />
                {suscrito ? 'Notificando' : 'Notificar'}
              </button>
            </div>
            {mensajeAccion && <p role="status" className={`text-xs ${c.text}`}>{mensajeAccion}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

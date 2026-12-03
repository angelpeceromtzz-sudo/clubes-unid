import { Link } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useAutenticacion } from '../../contexts/AuthContext';
import { useActividadRecurso } from '../../hooks/useActividadRecurso';
import { Spinner } from '../ui/Spinner';
import { BotonAccion } from '../ui/BotonAccion';
import { Icono } from '../ui/Icono';

export function NavegacionActividades() {
  const { estaAutenticado } = useAutenticacion();
  return <nav aria-label="Actividades" className="flex flex-wrap gap-3 text-sm font-semibold mb-7">
    <Link className="text-amber-600 dark:text-amber-400 hover:underline" to="/actividades">Todas las actividades</Link>
    <Link className="text-amber-600 dark:text-amber-400 hover:underline" to="/oferta">Oferta</Link>
    {estaAutenticado && <Link className="text-amber-600 dark:text-amber-400 hover:underline" to="/campus/campeche/alumno/panel">Mi panel</Link>}
  </nav>;
}

export function EstadoActividad({ estado, className = '' }) {
  const etiquetas = { abierta: 'Inscripciones abiertas', cerrada: 'Inscripciones cerradas', proxima: 'Próximamente', finalizada: 'Finalizada', informativa: 'Actividad informativa', pendiente_completar: 'Completa tu registro', confirmado: 'Inscripción confirmada', cancelado: 'Inscripción cancelada', borrador: 'Borrador', pendiente: 'En revisión', publicada: 'Publicada', rechazada: 'Con observaciones', archivada: 'Archivada' };
  return <span className={'inline-flex rounded-full px-3 py-1 text-xs font-semibold ' + (['abierta', 'confirmado', 'publicada'].includes(estado) ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-amber-500/15 text-amber-800 dark:text-amber-300') + ' ' + className}>{etiquetas[estado] || estado}</span>;
}

export function EncabezadoParticipante({ registro, invitado = registro?.tipo_participante === 'invitado' }) {
  const { modoOscuro, tema } = useTheme();
  const iniciales = (registro?.nombre_completo || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((parte) => Array.from(parte)[0]).join('').toLocaleUpperCase('es-MX') || '?';
  const identificacion = invitado
    ? `Invitado${registro?.folio ? ' · Folio ' + registro.folio : ''}`
    : registro?.matricula
      ? 'Matrícula ' + registro.matricula
      : registro?.folio
        ? 'Folio ' + registro.folio
        : 'Participante UNID';

  return <div className="flex min-w-0 flex-wrap items-center gap-3">
    <span aria-hidden="true" className={'grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-black ' + (modoOscuro ? 'bg-amber-400/20 text-amber-300' : 'bg-amber-100 text-amber-800')}>{iniciales}</span>
    <span className="min-w-0 flex-1 basis-32">
      <span className={'block break-words font-bold ' + tema.title}>{registro?.nombre_completo || 'Participante'}</span>
      <span className={'block break-words text-xs ' + tema.subtitle}>{identificacion}</span>
    </span>
    <EstadoActividad estado={registro?.estado} className="max-w-full shrink-0 whitespace-nowrap" />
  </div>;
}

export function FechaActividad({ fecha, hora }) {
  if (!fecha) return <span>Fecha por anunciar</span>;
  return <time dateTime={fecha}>{new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(fecha + 'T12:00:00Z'))}{hora ? ' · ' + hora : ''}</time>;
}

export function TarjetaActividad({ actividad, edicion, invitarParticipar = false }) {
  const { cardCls, tema } = useTheme();
  const invitar = invitarParticipar && edicion?.estado_registro === 'abierta';
  return <Link to={actividad.tipo==='club' ? '/campus/campeche/portal/club/'+actividad.id_club : '/actividades/' + actividad.slug + (edicion ? '?edicion=' + edicion.id_edicion : '')} className={'group block overflow-hidden rounded-2xl border transition-all hover:shadow-lg focus-visible:outline-2 focus-visible:outline-amber-400 ' + cardCls + (invitar ? ' border-amber-400/60 shadow-md shadow-amber-500/10 hover:border-amber-300' : '')}>
    {actividad.url_imagen && <img src={actividad.url_imagen} alt="" loading="lazy" className="w-full aspect-[16/9] object-cover" />}
    <div className="p-5 space-y-3">
      <h3 className={'text-xl font-black ' + tema.title}>{actividad.nombre}</h3>
      <p className={'text-sm leading-relaxed whitespace-pre-line ' + tema.subtitle}>{actividad.descripcion}</p>
      {edicion && <><p className={'text-sm ' + tema.text}><FechaActividad fecha={edicion.fecha_inicio} hora={edicion.hora_inicio} /></p><EstadoActividad estado={edicion.estado_registro} /></>}
      {invitar
        ? <span className="flex items-center gap-2 text-sm font-bold text-amber-600 dark:text-amber-300">Participa en esta edición<Icono nombre="arrow-right" className="w-4 h-4 transition-transform group-hover:translate-x-1" /></span>
        : <span className="flex items-center gap-2 text-sm font-semibold text-amber-600 dark:text-amber-400">{edicion ? 'Ver esta edición' : actividad.tipo==='club' ? 'Conocer el club' : 'Conocer la actividad'}<Icono nombre="arrow-right" className="w-4 h-4" /></span>}
    </div>
  </Link>;
}

export function CatalogoActividades({
  soloDestacadas = false,
  soloInscripcionesAbiertas = false,
  enOferta = false,
  invitarParticipar = false,
  excluirConInscripcionAbierta = false,
}) {
  const { datos, error, cargando, recargar } = useActividadRecurso(enOferta ? '/?tipo=todos' : '/', 'publico', true);
  const { tema } = useTheme();
  if (cargando) return soloDestacadas || soloInscripcionesAbiertas ? null : <Spinner />;
  if (error) return soloDestacadas || soloInscripcionesAbiertas ? null : <div role="alert" className="space-y-3"><p>{error}</p><BotonAccion variant="outline" onClick={recargar}>Volver a intentar</BotonAccion></div>;
  const actividades = (datos?.actividades || []).filter((actividad) => !enOferta || actividad.mostrar_en_oferta);
  const destacadas = actividades.flatMap((actividad) => actividad.ediciones.filter((edicion) => edicion.destacada).map((edicion) => ({ actividad, edicion })));
  const abiertas = actividades.flatMap((actividad) => actividad.ediciones.filter((edicion) => edicion.estado_registro === 'abierta').map((edicion) => ({ actividad, edicion })));
  const actividadesRestantes = excluirConInscripcionAbierta
    ? actividades.filter((actividad) => !actividad.ediciones.some((edicion) => edicion.estado_registro === 'abierta'))
    : actividades;
  if (soloDestacadas && !destacadas.length) return null;
  if (soloInscripcionesAbiertas && !abiertas.length) return null;
  return <section aria-label={soloInscripcionesAbiertas ? 'Inscripciones abiertas' : soloDestacadas ? 'Actividades destacadas' : 'Actividades universitarias'} className="space-y-5">
    {(soloDestacadas || soloInscripcionesAbiertas) && <h2 className={'text-2xl font-black ' + tema.title}>{soloInscripcionesAbiertas ? 'Inscripciones abiertas' : 'Actividades destacadas'}</h2>}
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {soloInscripcionesAbiertas
        ? abiertas.map(({ actividad, edicion }) => <TarjetaActividad key={edicion.id_edicion} actividad={actividad} edicion={edicion} invitarParticipar={invitarParticipar} />)
        : soloDestacadas
          ? destacadas.map(({ actividad, edicion }) => <TarjetaActividad key={edicion.id_edicion} actividad={actividad} edicion={edicion} invitarParticipar={invitarParticipar} />)
          : actividadesRestantes.map((actividad) => <TarjetaActividad key={actividad.id_actividad} actividad={actividad} />)}
    </div>
    {!soloDestacadas && !soloInscripcionesAbiertas && !actividadesRestantes.length && <p className={tema.subtitle}>Próximamente podrás conocer nuevas actividades.</p>}
  </section>;
}

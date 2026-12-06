import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../../../contexts/ThemeContext';
import {
  TELEFONO_SOPORTE,
  TELEFONO_SOPORTE_HREF,
  URL_OPINION,
  obtenerAccesoPanel,
  obtenerGuiaAyuda,
} from '../../../config/ayuda';
import { BotonCerrar } from '../../ui/BotonCerrar';
import { Icono } from '../../ui/Icono';
import { ModalBase } from '../../ui/ModalBase';

function Cabecera({ titulo, subtitulo, onClose, onVolver }) {
  const { tema, modoOscuro } = useTheme();

  return (
    <div className="mb-5 flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-1.5">
        {onVolver && (
          <button
            type="button"
            onClick={onVolver}
            aria-label="Volver"
            className={`-ml-1.5 mt-0.5 shrink-0 rounded-full p-1.5 transition-colors cursor-pointer ${
              modoOscuro
                ? 'text-slate-300 hover:bg-slate-700/50 hover:text-amber-400'
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Icono nombre="arrow-left" className="h-5 w-5" strokeWidth={2} />
          </button>
        )}
        <div className="min-w-0">
          <h3 className={`text-lg font-black uppercase leading-tight tracking-wider ${tema.title}`}>{titulo}</h3>
          {subtitulo && <p className={`mt-1 text-xs leading-relaxed ${tema.subtitle}`}>{subtitulo}</p>}
        </div>
      </div>
      <BotonCerrar onClick={onClose} className="shrink-0" />
    </div>
  );
}

function FilaAyuda({
  icono,
  titulo,
  subtitulo,
  to,
  estado,
  onClick,
  deshabilitada = false,
  destacada = false,
}) {
  const { tema, modoOscuro } = useTheme();
  const base = 'group flex w-full items-center gap-3.5 rounded-xl px-3 py-3 text-left transition-colors';
  const fondo = deshabilitada
    ? (destacada ? (modoOscuro ? 'bg-amber-400/[0.06]' : 'bg-amber-50') : '')
    : destacada
      ? (modoOscuro ? 'bg-amber-400/[0.06] hover:bg-amber-400/[0.12]' : 'bg-amber-50 hover:bg-amber-100/70')
      : tema.dropdownItem;
  const foco = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-400/60';
  const iconoCls = deshabilitada
    ? (modoOscuro ? 'bg-slate-800 text-slate-500' : 'bg-slate-100 text-slate-400')
    : destacada
      ? (modoOscuro ? 'bg-amber-400/15 text-amber-400' : 'bg-amber-100 text-amber-700')
      : (modoOscuro ? 'bg-amber-400/10 text-amber-400' : 'bg-amber-50 text-amber-600');

  const contenido = (
    <>
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconoCls}`}>
        <Icono nombre={icono} className="h-5 w-5" strokeWidth={2} />
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block text-sm font-bold ${deshabilitada ? tema.subtitle : tema.title}`}>{titulo}</span>
        {subtitulo && <span className={`mt-0.5 block text-xs leading-relaxed ${tema.subtitle}`}>{subtitulo}</span>}
      </span>
      {deshabilitada ? (
        <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-black uppercase tracking-wider ${
          modoOscuro ? 'border-slate-700 text-slate-400' : 'border-slate-200 text-slate-500'
        }`}>
          Próximamente
        </span>
      ) : (
        <Icono
          nombre="chevron-right"
          className={`h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5 ${
            destacada ? 'text-amber-500' : tema.subtitle
          }`}
          strokeWidth={2}
        />
      )}
    </>
  );

  if (deshabilitada) {
    return <button type="button" disabled className={`${base} cursor-default ${fondo}`}>{contenido}</button>;
  }

  if (to && /^(mailto:|tel:|https?:)/.test(to)) {
    return <a href={to} onClick={onClick} className={`${base} cursor-pointer ${fondo} ${foco}`}>{contenido}</a>;
  }

  if (to) {
    return <Link to={to} state={estado} onClick={onClick} className={`${base} cursor-pointer ${fondo} ${foco}`}>{contenido}</Link>;
  }

  return <button type="button" onClick={onClick} className={`${base} cursor-pointer ${fondo} ${foco}`}>{contenido}</button>;
}

export function ModalAyuda({ show, onClose, user, mostrarTutorial = false, onVerTutorial }) {
  const { tema, modoOscuro } = useTheme();
  const location = useLocation();
  const [vista, setVista] = useState('menu');
  const accesoPanel = obtenerAccesoPanel(user);
  const guia = obtenerGuiaAyuda(user?.id_rol);
  const esAdminReportes = [3, 7].includes(Number(user?.id_rol));
  const estadoOrigen = { rutaOrigen: `${location.pathname}${location.search}` };
  const opinionDisponible = Boolean(URL_OPINION);

  function cerrar() {
    setVista('menu');
    onClose();
  }

  const notaCls = `mt-4 rounded-xl border p-3 text-xs leading-relaxed ${
    modoOscuro ? 'border-slate-700/60 bg-slate-800/30 text-slate-400' : 'border-slate-200 bg-slate-50 text-slate-600'
  }`;
  const botonPrimario = 'flex w-full items-center justify-center gap-2 rounded-full bg-amber-400 px-4 py-3 text-sm font-black text-[#0e162c] transition hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e162c] focus-visible:ring-offset-2 focus-visible:ring-offset-amber-400';

  return (
    <ModalBase show={show} onClose={cerrar} maxWidth="max-w-lg">
      {vista === 'menu' && (
        <>
          <Cabecera titulo="Ayuda" subtitulo="¿En qué podemos ayudarte?" onClose={cerrar} />
          <nav aria-label="Opciones de ayuda" className={`divide-y ${modoOscuro ? 'divide-slate-700/50' : 'divide-slate-200'}`}>
            <FilaAyuda
              icono="help"
              titulo="Centro de ayuda y preguntas frecuentes"
              subtitulo="Respuestas sobre postulaciones, seguimiento, cuenta y acceso."
              to="/preguntas-frecuentes"
              estado={estadoOrigen}
              onClick={cerrar}
            />
            {accesoPanel && (
              <FilaAyuda
                icono="profile"
                titulo={accesoPanel.titulo}
                subtitulo={accesoPanel.subtitulo}
                to={accesoPanel.ruta}
                onClick={cerrar}
              />
            )}
            <FilaAyuda
              icono={guia.icono}
              titulo={guia.titulo}
              subtitulo={guia.subtitulo}
              onClick={() => setVista('guia')}
            />
            <FilaAyuda
              icono="shield-check"
              titulo="Privacidad, normas y seguridad"
              subtitulo="Aviso de privacidad, términos y reglas de participación."
              onClick={() => setVista('privacidad')}
            />
            <FilaAyuda
              icono="headphones"
              titulo="Reportes y soporte técnico"
              subtitulo={`Reporta un problema o llama al ${TELEFONO_SOPORTE}.`}
              onClick={() => setVista('soporte')}
            />
            {opinionDisponible ? (
              <FilaAyuda
                icono="thumbs-up"
                titulo="Danos tu opinión"
                subtitulo="¿Cómo ha sido tu experiencia usando Clubs UNID?"
                to={URL_OPINION}
                onClick={cerrar}
                destacada
              />
            ) : (
              <FilaAyuda
                icono="thumbs-up"
                titulo="Danos tu opinión"
                subtitulo="Estamos preparando una encuesta para conocer tu experiencia usando Clubs UNID."
                deshabilitada
                destacada
              />
            )}
          </nav>
          {mostrarTutorial && (
            <div className={`mt-3 border-t pt-3 ${modoOscuro ? 'border-slate-700/50' : 'border-slate-200'}`}>
              <FilaAyuda
                icono="refresh-cw"
                titulo="Volver a ver el tutorial"
                subtitulo="Recorre de nuevo las funciones principales."
                onClick={() => { setVista('menu'); onVerTutorial?.(); }}
              />
            </div>
          )}
        </>
      )}

      {vista === 'guia' && (
        <>
          <Cabecera
            titulo={guia.titulo}
            subtitulo={guia.subtitulo}
            onClose={cerrar}
            onVolver={() => setVista('menu')}
          />
          <p className={`text-sm leading-relaxed ${modoOscuro ? 'text-slate-300' : 'text-slate-600'}`}>{guia.intro}</p>
          <ol className="mt-4 space-y-2.5">
            {guia.pasos.map((paso, indice) => (
              <li
                key={paso.titulo}
                className={`flex gap-3 rounded-xl border p-3 ${
                  modoOscuro ? 'border-slate-700/60 bg-slate-800/30' : 'border-slate-200 bg-slate-50'
                }`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-400 text-xs font-black text-[#0e162c]">
                  {indice + 1}
                </span>
                <div className="min-w-0">
                  <p className={`text-sm font-bold ${tema.title}`}>{paso.titulo}</p>
                  <p className={`mt-0.5 text-xs leading-relaxed ${tema.subtitle}`}>{paso.texto}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-5 space-y-2.5">
            <Link to={accesoPanel?.ruta || '/campus/campeche/portal'} onClick={cerrar} className={botonPrimario}>
              {accesoPanel ? 'Ir a mi panel' : 'Explorar clubs'}
              <Icono nombre="arrow-right" className="h-4 w-4" strokeWidth={2} />
            </Link>
            <Link
              to="/preguntas-frecuentes"
              state={estadoOrigen}
              onClick={cerrar}
              className={`block text-center text-xs font-bold transition ${
                modoOscuro ? 'text-amber-400 hover:text-amber-300' : 'text-amber-600 hover:text-amber-700'
              }`}
            >
              Ver preguntas frecuentes
            </Link>
          </div>
        </>
      )}

      {vista === 'privacidad' && (
        <>
          <Cabecera
            titulo="Privacidad, normas y seguridad"
            subtitulo="Consulta cómo cuidamos tus datos y qué se espera de tu participación."
            onClose={cerrar}
            onVolver={() => setVista('menu')}
          />
          <nav aria-label="Documentos legales" className={`divide-y ${modoOscuro ? 'divide-slate-700/50' : 'divide-slate-200'}`}>
            <FilaAyuda
              icono="shield-check"
              titulo="Aviso de Privacidad"
              subtitulo="Cómo tratamos y protegemos tus datos personales."
              to="/privacidad"
              estado={estadoOrigen}
              onClick={cerrar}
            />
            <FilaAyuda
              icono="file"
              titulo="Términos y Condiciones"
              subtitulo="Uso de la plataforma, conducta y registro de asistencias."
              to="/terminos"
              estado={estadoOrigen}
              onClick={cerrar}
            />
          </nav>
          <div className={notaCls}>
            <p className="flex gap-2">
              <Icono nombre="lock" className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" strokeWidth={2} />
              <span>Usa tu correo institucional, no compartas tus códigos de acceso y cierra sesión en equipos compartidos.</span>
            </p>
          </div>
        </>
      )}

      {vista === 'soporte' && (
        <>
          <Cabecera
            titulo="Reportes y soporte técnico"
            subtitulo="Reporta un problema o contacta al equipo de administración."
            onClose={cerrar}
            onVolver={() => setVista('menu')}
          />
          <nav aria-label="Opciones de soporte" className={`divide-y ${modoOscuro ? 'divide-slate-700/50' : 'divide-slate-200'}`}>
            <FilaAyuda
              icono="alert-triangle"
              titulo="Reportar un problema"
              subtitulo="Errores, accesos o dudas. Recibirás un folio de seguimiento."
              to="/reportar-problemas"
              estado={estadoOrigen}
              onClick={cerrar}
            />
            <FilaAyuda
              icono="headphones"
              titulo="Llamar a soporte técnico"
              subtitulo={TELEFONO_SOPORTE}
              to={TELEFONO_SOPORTE_HREF}
              onClick={cerrar}
            />
            {esAdminReportes && (
              <FilaAyuda
                icono="clipboard"
                titulo="Revisar reportes recibidos"
                subtitulo="Consulta folios, estados e incidencias del campus."
                to="/admin/panel?seccion=reportes"
                onClick={cerrar}
              />
            )}
          </nav>
          <div className={notaCls}>
            <p className="flex gap-2">
              <Icono nombre="info" className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" strokeWidth={2} />
              <span>Al enviar un reporte recibirás un folio. Guárdalo para dar seguimiento con el equipo administrativo.</span>
            </p>
          </div>
        </>
      )}
    </ModalBase>
  );
}

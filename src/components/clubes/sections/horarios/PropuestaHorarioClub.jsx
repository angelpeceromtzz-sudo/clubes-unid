import { useEffect, useState } from 'react';
import { useTheme } from '../../../../contexts/ThemeContext';
import { propuestaHorarioService as servicio } from '../../../../services/propuestaHorario.service';
import { api } from '../../../../services/api';
import { fechaHoyCampus } from '../../../../utils/fechas';
import { Icono } from '../../../ui/Icono';

import { DIAS, DIAS_SEMANA } from '../../../../constants/horario';
const ESTADOS = { borrador: 'En preparación', pendiente: 'Pendiente de Coordinación', aprobado: 'Aprobado', rechazado: 'Requiere correcciones' };
function formulario(s, horarios = []) {
  return { vigencia_inicio: String(s?.vigencia_inicio || fechaHoyCampus()).slice(0, 10), vigencia_fin: String(s?.vigencia_fin || '').slice(0, 10),
    detalle: (s?.detalle || horarios).map((h) => ({ id_espacio: h.id_espacio || '', dia_semana: h.dia_semana, hora_inicio: String(h.hora_inicio).slice(0,5), hora_fin: String(h.hora_fin).slice(0,5), descripcion: h.descripcion || '', ubicacion_maps: h.ubicacion_maps || '' })) };
}
export function PropuestaHorarioClub({ club }) {
  const { tema, inputCls, selectCls, cardCls } = useTheme();
  const [espacios, setEspacios] = useState([]);
  const [hayHorarioOficial, setHayHorarioOficial] = useState(false);
  const [propuesta, setPropuesta] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [form, setForm] = useState(() => formulario(null));
  const [versionCargada, setVersionCargada] = useState('');
  const [cargando, setCargando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [edicion, setEdicion] = useState(null);
  const [errorSesion, setErrorSesion] = useState('');
  useEffect(() => {
    let activo = true;
    Promise.all([servicio.espacios(), servicio.listar(club.id_club), api.getHorarios(club.id_club)]).then(([lugares, solicitudes, horarios]) => {
      if (!activo) return;
      const actual = solicitudes.find((s) => ['borrador', 'pendiente'].includes(s.estado)) || (solicitudes[0]?.estado === 'rechazado' ? solicitudes[0] : null);
      const datosIniciales = formulario(actual, horarios);
      setEspacios(lugares); setHistorial(solicitudes); setPropuesta(actual); setForm(datosIniciales); setVersionCargada(JSON.stringify(datosIniciales)); setHayHorarioOficial(horarios.length > 0);
    }).catch((err) => { if (activo) setError(err.message); }).finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [club.id_club]);
  const pendiente = propuesta?.estado === 'pendiente';
  const propuestaNuevaVacia = !form.detalle.length && !hayHorarioOficial;
  const hayCambiosSinEnviar = !pendiente && Boolean(versionCargada) && JSON.stringify(form) !== versionCargada;
  function abrirSesion(dia, indice = null) {
    const sesion = indice === null ? { dia_semana: dia, hora_inicio: '09:00', hora_fin: '10:00', id_espacio: '', descripcion: '', ubicacion_maps: '' } : form.detalle[indice];
    setEdicion({ indice, dia, dias: [dia], sesion: { ...sesion } });
    setErrorSesion('');
  }
  function cambiarSesion(campo, valor) {
    setEdicion((actual) => ({ ...actual, sesion: { ...actual.sesion, [campo]: valor } }));
    setErrorSesion('');
  }
  function guardarSesion() {
    const { indice, dias, sesion } = edicion;
    if (!sesion.hora_inicio || !sesion.hora_fin || sesion.hora_fin <= sesion.hora_inicio) {
      setErrorSesion('La hora de fin debe ser posterior a la de inicio.'); return;
    }
    if (!Number.isSafeInteger(sesion.id_espacio) || sesion.id_espacio < 1) {
      setErrorSesion('Selecciona un lugar.'); return;
    }
    if (form.detalle.length - (indice === null ? 0 : 1) + dias.length > 100) {
      setErrorSesion('La propuesta admite hasta 100 sesiones.'); return;
    }
    const otras = form.detalle.filter((_, i) => i !== indice);
    if (dias.some((dia) => otras.some((h) => h.dia_semana === dia && sesion.hora_inicio < h.hora_fin && sesion.hora_fin > h.hora_inicio))) {
      setErrorSesion('Ya hay una sesión del club en ese horario.'); return;
    }
    const nuevas = dias.map((dia) => ({ ...sesion, dia_semana: dia }));
    setForm((actual) => ({ ...actual, detalle: indice === null ? [...actual.detalle, ...nuevas] : actual.detalle.map((h, i) => i === indice ? nuevas[0] : h) }));
    setEdicion(null); setErrorSesion(''); setError('');
  }
  function quitarSesion(indice) {
    setForm((actual) => ({ ...actual, detalle: actual.detalle.filter((_, i) => i !== indice) }));
  }
  function incorporar(s) { setPropuesta(s); setHistorial((lista) => [s, ...lista.filter((otro) => otro.id_solicitud !== s.id_solicitud)]); }
  async function guardar() {
    if (ocupado || pendiente) return;
    if (edicion) { setError('Guarda o cancela la sesión abierta antes de enviar.'); return; }
    setOcupado(true); setError(''); setMensaje('');
    try {
      const datos = { ...form, vigencia_fin: form.vigencia_fin || null };
      const guardada = propuesta ? await servicio.editar(propuesta.id_solicitud, datos) : await servicio.crear(club.id_club, datos);
      incorporar(guardada);
      incorporar(await servicio.enviar(guardada.id_solicitud)); setVersionCargada(JSON.stringify(form)); setMensaje('Horario enviado a admin para aprobación. Se repetirá cada semana, sin fecha de término salvo que indiques una.');
    } catch (err) { setError(err.message); }
    finally { setOcupado(false); }
  }
  async function retirar() {
    setOcupado(true); setError('');
    try { incorporar(await servicio.retirar(propuesta.id_solicitud)); setMensaje('Propuesta retirada de revisión. Ya puedes corregirla.'); }
    catch (err) { setError(err.message); }
    finally { setOcupado(false); }
  }
  async function actualizarEspacios() {
    setError('');
    try { setEspacios(await servicio.espacios()); }
    catch (err) { setError(err.message); }
  }
  return <section className={`mt-5 rounded-2xl border p-4 sm:p-6 ${cardCls}`} aria-labelledby="titulo-propuesta-horario">
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3"><div className="min-w-0 flex-1 basis-64"><h3 id="titulo-propuesta-horario" className={`text-base font-bold ${tema.title}`}>Proponer un horario</h3><p className={`mt-1 text-xs leading-relaxed ${tema.subtitle}`}>Elige los días y las horas habituales del club. Se repetirán cada semana hasta que cambies el horario; admin debe aprobarlo antes de que sea público.</p></div><span className="shrink-0 rounded-full bg-amber-400/10 px-3 py-1 text-[11px] font-semibold text-amber-600">{ESTADOS[propuesta?.estado] || 'Nueva propuesta'}</span></div>
    {error && <p role="alert" className="mb-4 text-sm text-red-500">{error}</p>}{mensaje && <p role="status" className="mb-4 text-sm text-emerald-600">{mensaje}</p>}
    {cargando ? <p className={`text-sm ${tema.subtitle}`}>Cargando horario y lugares…</p> : <>
      {propuesta?.observaciones && <p className="mb-4 rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-xs text-amber-600">Observaciones de Coordinación: {propuesta.observaciones}</p>}
      <form onSubmit={(e) => { e.preventDefault(); guardar(); }}>
        <fieldset disabled={ocupado || pendiente} className="space-y-4">
          <details><summary className={`text-xs font-semibold cursor-pointer ${tema.title}`}>Periodo opcional: programar inicio o fecha de término</summary><p className={`my-2 text-xs ${tema.subtitle}`}>Por defecto empieza desde hoy y no vence. Estas fechas delimitan el periodo completo, no una sola semana.</p><div className="grid gap-3 sm:grid-cols-2"><label className={`text-xs font-semibold ${tema.title}`}>Válido desde<input aria-label="Válido desde" type="date" value={form.vigencia_inicio} onChange={(e) => setForm((p) => ({ ...p, vigencia_inicio: e.target.value }))} required className={`${inputCls} mt-1.5`} /></label><label className={`text-xs font-semibold ${tema.title}`}>Válido hasta (opcional)<input aria-label="Válido hasta (opcional)" type="date" value={form.vigencia_fin} min={form.vigencia_inicio} onChange={(e) => setForm((p) => ({ ...p, vigencia_fin: e.target.value }))} className={`${inputCls} mt-1.5`} /></label></div></details>
          {!espacios.length && <div className="flex flex-wrap items-center gap-2 text-xs text-amber-600"><p>Coordinación debe registrar un lugar antes de enviar el horario.</p><button type="button" onClick={actualizarEspacios} className="font-semibold underline cursor-pointer">Actualizar lugares</button></div>}
          <div className="grid gap-3 md:grid-cols-2">
            {DIAS_SEMANA.map((dia) => {
              const sesiones = form.detalle.map((h, indice) => ({ ...h, indice })).filter((h) => h.dia_semana === dia).sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio));
              const abierta = edicion?.dia === dia;
              return <section key={dia} className={`min-w-0 rounded-xl border p-3 sm:p-4 ${cardCls}`} aria-label={DIAS[dia]}>
                <div className="flex items-center justify-between gap-2"><h4 className={`text-sm font-bold ${tema.title}`}>{DIAS[dia]}</h4><span className={`text-xs ${tema.subtitle}`}>{sesiones.length ? `${sesiones.length} ${sesiones.length === 1 ? 'sesión' : 'sesiones'}` : 'Sin sesiones'}</span></div>
                {sesiones.length > 0 && <ul className="mt-3 space-y-2">{sesiones.map((h) => <li key={h.indice} className="flex min-w-0 items-start justify-between gap-2 rounded-lg border border-slate-400/20 p-2.5">
                  <div className="min-w-0"><p className={`text-sm font-semibold ${tema.title}`}>{h.hora_inicio}–{h.hora_fin}</p><p className={`break-words text-xs ${tema.subtitle}`}>{espacios.find((l) => l.id_espacio === h.id_espacio)?.nombre || 'Lugar pendiente'}</p>{h.descripcion && <p className={`mt-1 break-words text-xs ${tema.subtitle}`}>{h.descripcion}</p>}</div>
                  {!pendiente && <div className="flex shrink-0 gap-1"><button type="button" onClick={() => abrirSesion(dia, h.indice)} aria-label={`Editar sesión del ${DIAS[dia]} a las ${h.hora_inicio}`} className={`rounded px-2 py-1 text-xs font-semibold ${selectCls}`}>Editar</button><button type="button" onClick={() => quitarSesion(h.indice)} aria-label={`Quitar sesión del ${DIAS[dia]} a las ${h.hora_inicio}`} className="rounded px-2 py-1 text-xs font-semibold text-red-500">Quitar</button></div>}
                </li>)}</ul>}
                {abierta && !pendiente ? <div className="mt-3 space-y-3 border-t border-slate-400/20 pt-4" role="group" aria-label={`${edicion.indice === null ? 'Agregar' : 'Editar'} sesión del ${DIAS[dia]}`}>
                  <p className={`text-xs font-bold ${tema.title}`}>{edicion.indice === null ? 'Nueva sesión' : 'Editar sesión'}</p>
                  <div className="grid gap-3 sm:grid-cols-2"><label className={`text-xs font-semibold ${tema.title}`}>Inicio<input type="time" value={edicion.sesion.hora_inicio} onChange={(e) => cambiarSesion('hora_inicio', e.target.value)} className={`${inputCls} mt-1`} /></label><label className={`text-xs font-semibold ${tema.title}`}>Fin<input type="time" value={edicion.sesion.hora_fin} onChange={(e) => cambiarSesion('hora_fin', e.target.value)} className={`${inputCls} mt-1`} /></label></div>
                  <label className={`block text-xs font-semibold ${tema.title}`}>Lugar<select value={edicion.sesion.id_espacio} onChange={(e) => cambiarSesion('id_espacio', Number(e.target.value))} className={`${inputCls} mt-1 text-xs`}><option value="">Selecciona un lugar…</option>{espacios.map((l) => <option key={l.id_espacio} value={l.id_espacio}>{l.nombre}</option>)}</select></label>
                  <label className={`block text-xs font-semibold ${tema.title}`}>Nota (opcional)<input value={edicion.sesion.descripcion} onChange={(e) => cambiarSesion('descripcion', e.target.value)} maxLength={500} placeholder="Actividad o indicación" className={`${inputCls} mt-1 text-xs`} /></label>
                  {edicion.indice === null && <fieldset><legend className={`mb-2 text-xs font-semibold ${tema.title}`}>Repetir también en</legend><div className="flex flex-wrap gap-2">{DIAS_SEMANA.filter((otro) => otro !== dia).map((otro) => <label key={otro} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs ${cardCls}`}><input type="checkbox" checked={edicion.dias.includes(otro)} onChange={(e) => setEdicion((actual) => ({ ...actual, dias: e.target.checked ? [...actual.dias, otro] : actual.dias.filter((d) => d !== otro) }))} />{DIAS[otro]}</label>)}</div></fieldset>}
                  {edicion.indice === null && <p aria-live="polite" className={`text-xs font-medium ${tema.title}`}>Se agregará a {DIAS_SEMANA.filter((otro) => edicion.dias.includes(otro)).map((otro) => DIAS[otro]).join(', ')}. Después podrás editar cada sesión por separado.</p>}
                  {errorSesion && <p role="alert" className="text-xs text-red-500">{errorSesion}</p>}
                  <div className="flex gap-2"><button type="button" onClick={guardarSesion} className="rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950">Guardar sesión</button><button type="button" onClick={() => { setEdicion(null); setErrorSesion(''); }} className={`rounded-lg border px-3 py-2 text-xs ${cardCls}`}>Cancelar</button></div>
                </div> : !pendiente && <button type="button" onClick={() => abrirSesion(dia)} className={`mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold ${selectCls}`}><Icono nombre="plus" className="h-4 w-4" />Agregar sesión</button>}
              </section>;
            })}
          </div>
          <div className={`rounded-xl border p-4 ${cardCls}`}><p className={`text-sm font-bold ${tema.title}`}>Resumen semanal · {form.detalle.length} {form.detalle.length === 1 ? 'sesión' : 'sesiones'} en {new Set(form.detalle.map((h) => h.dia_semana)).size} {new Set(form.detalle.map((h) => h.dia_semana)).size === 1 ? 'día' : 'días'}</p><p className={`mt-1 text-xs ${tema.subtitle}`}>Se repetirá cada semana. Coordinación revisará la propuesta antes de publicarla.</p>{hayCambiosSinEnviar && <p role="status" className="mt-3 rounded-lg bg-amber-400/10 px-3 py-2 text-xs font-semibold text-amber-700 dark:text-amber-300">Tienes cambios sin enviar. El horario oficial no se actualizará hasta que los envíes y Coordinación los apruebe.</p>}<button type="submit" disabled={propuestaNuevaVacia || (!espacios.length && form.detalle.length > 0)} className="mt-3 w-full rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 cursor-pointer disabled:opacity-40 sm:w-auto">{ocupado ? 'Enviando…' : 'Enviar horario a aprobación'}</button></div>
          {!form.detalle.length && <p className="text-xs text-amber-600">{hayHorarioOficial ? 'Enviar sin sesiones solicitará retirar el horario oficial, sujeto a aprobación.' : 'Agrega al menos una sesión para proponer un horario.'}</p>}
        </fieldset>
      </form>
      {pendiente && <button type="button" disabled={ocupado} onClick={retirar} className={`mt-4 rounded-lg border px-4 py-2 text-xs font-semibold cursor-pointer ${cardCls}`}>Retirar para corregir</button>}
      {historial.length > 0 && <details className="mt-5"><summary className={`text-xs font-semibold cursor-pointer ${tema.title}`}>Versiones y decisiones anteriores</summary><div className="mt-3 space-y-2">{historial.map((s) => <p key={s.id_solicitud} className={`text-xs ${tema.subtitle}`}>Propuesta #{s.id_solicitud} · {ESTADOS[s.estado]}{s.observaciones ? ` · ${s.observaciones}` : ''}</p>)}</div></details>}
    </>}
  </section>;
}

import {useState} from 'react';
import {useAutenticacion} from '../../contexts/AuthContext';
import {useTheme} from '../../contexts/ThemeContext';
import {useActividadRecurso} from '../../hooks/useActividadRecurso';
import {useLicenciaturas} from '../../hooks/useLicenciaturas';
import {actividadService} from '../../services/actividad.service';
import {VistaPreviaActividad} from './VistaPreviaActividad';
import {AccionesRevisionActividad,FormularioOpcionAporte} from './EditoresActividad';
import {GestorFotosActividad} from './GestorFotosActividad';

import {TrasladoActividad} from './GestionCatalogoExtra';
import {BotonAccion} from '../ui/BotonAccion';
import {Spinner} from '../ui/Spinner';
import {PaseListaActividad} from './PaseListaActividad';
import {GestionCartasTrineo} from './GestionCartasTrineo';
import {ListaParticipantesActividad} from './ListaParticipantesActividad';

export function OperacionEdicionActividad({ actividad, edicion, puedeAprobar, puedeAprobarEdicion=puedeAprobar, puedePublicar=false, puedeBorrar=false, operarRevision, pendienteRevision, seccion = 'todo', seccionesVisitadas = new Set(), onEditarEdicion }) {
  const { usuario } = useAutenticacion();
  const { datos, cargando, error, recargar } = useActividadRecurso('/gestion/ediciones/' + edicion.id_edicion, usuario.id_usuario || usuario.id, false, { conservarDatosAlRecargar: true });
  const cartasGestion = useActividadRecurso(edicion.plantilla === 'trineo' ? '/gestion/ediciones/' + edicion.id_edicion + '/cartas' : null, usuario.id_usuario || usuario.id, 30000);
  const { tema } = useTheme();
  const { licenciaturas } = useLicenciaturas();
  const [opcionEditada, setOpcionEditada] = useState(null);
  const [verPublicada,setVerPublicada]=useState(false);
  const [secciones,setSecciones]=useState({inscripciones:seccion==='participantes',aportes:seccion==='aportaciones',participantes:seccion==='participantes' || seccion==='todo',fotos:seccion==='fotografias',asistencia:seccion==='asistencia'});
  const [seccionesCambiadas,setSeccionesCambiadas]=useState({});
  const alternar=(nombre)=>(evento)=>{
    const abierta=evento.currentTarget.open;
    setSecciones((actual)=>actual[nombre]===abierta ? actual : {...actual,[nombre]:abierta});
    if(seccion!=='todo') setSeccionesCambiadas((actual)=>({...actual,[nombre]:abierta}));
  };
  const estaAbierta=(nombre)=>{
    if(seccion==='todo') return secciones[nombre];
    if(Object.hasOwn(seccionesCambiadas,nombre)) return seccionesCambiadas[nombre];
    return seccion==='participantes' && ['inscripciones','participantes'].includes(nombre)
      || seccion==='asistencia' && nombre==='asistencia'
      || seccion==='fotografias' && nombre==='fotos'
      || seccion==='aportaciones' && nombre==='aportes';
  };
  const [errorOperacion, setErrorOperacion] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [pendiente, setPendiente] = useState(false);
  async function operar(trabajo) {
    if (pendiente) return;
    setPendiente(true); setErrorOperacion(''); setMensaje('');
    try { await trabajo(); setMensaje('Cambios guardados.'); recargar(); }
    catch (fallo) { setErrorOperacion(fallo.mensajeServidor || fallo.message); }
    finally { setPendiente(false); }
  }
  const visible=(nombre)=>seccion==='todo' || seccion===nombre;
  const montar=(nombre)=>seccion==='todo' || seccionesVisitadas.has(nombre);
  if (cargando) return <Spinner />;
  if (error) return <div role="alert"><p>{error}</p><BotonAccion onClick={recargar}>Volver a intentar</BotonAccion></div>;
  const registrosConAportaciones = datos.registros.filter((registro) => registro.aportaciones.some((aporte) => !aporte.es_regalo_carta));
  const editarCatalogo = datos.edicion.estado !== 'archivada' && (datos.edicion.estado !== 'publicada' || puedePublicar || puedeAprobar) && (puedePublicar || (datos.edicion.estado !== 'pendiente' && datos.edicion.estado_propuesta !== 'pendiente'));
  const version=verPublicada ? datos.edicion : {...datos.edicion,...datos.edicion.propuesta};
  const contexto=actividad;
  return <div className="space-y-8">
     {montar('ediciones') && <section hidden={!visible('ediciones')} className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><h3 className="text-lg font-bold">Vista previa de esta edición</h3><div className="flex flex-wrap items-center gap-2">{datos.edicion.propuesta && <BotonAccion variant="outline" size="sm" onClick={()=>setVerPublicada((actual)=>!actual)}>{verPublicada ? 'Ver propuesta' : 'Comparar con la versión publicada'}</BotonAccion>}{onEditarEdicion && <BotonAccion variant="outline" size="sm" disabled={edicion.estado==='archivada' || (!puedePublicar && (edicion.estado==='pendiente' || edicion.estado_propuesta==='pendiente'))} onClick={onEditarEdicion}>Editar edición</BotonAccion>}{puedeBorrar && <BotonAccion variant="danger" size="sm" disabled={pendienteRevision} onClick={() => { if (window.confirm('¿Borrar definitivamente esta edición y todos sus datos asociados? Esta acción no se puede deshacer.')) operarRevision(() => actividadService.borrarEdicion(edicion.id_edicion), 'Edición borrada definitivamente.'); }}>Borrar edición</BotonAccion>}</div></div><p className="text-sm">{verPublicada ? 'Estás consultando la versión publicada.' : 'Revisa lo que verán los alumnos al abrir esta edición.'}</p><VistaPreviaActividad actividad={contexto} edicion={version} catalogo={datos.catalogo}/></section>}
     {montar('ediciones') && visible('ediciones') && (edicion.estado!=='publicada' || edicion.propuesta || puedeAprobar) && <section aria-label="Publicación de la edición" className="space-y-3 rounded-xl bg-amber-400/10 p-4"><h3 className="font-bold">Publicación</h3>{!puedePublicar && <p className="text-sm">Coordinación o Rectoría revisan esta edición antes de publicarla.</p>}<fieldset disabled={pendienteRevision}><AccionesRevisionActividad tipo="ediciones" entidad={edicion} puedeAprobar={puedeAprobarEdicion} puedePublicar={puedePublicar} puedeArchivar={puedeAprobar} operar={operarRevision} bloqueoPublicacion={actividad.estado!=='publicada' ? 'Publica primero la información general de la actividad.' : verPublicada && datos.edicion.propuesta ? 'Abre el borrador para publicar los cambios.' : ''}/></fieldset></section>}
    {mensaje && <p role="status" className="text-emerald-700 dark:text-emerald-300">{mensaje}</p>}{errorOperacion && <p role="alert" className="text-red-600 dark:text-red-400">{errorOperacion}</p>}
    <fieldset disabled={pendiente} className="space-y-8">
      {montar('aportaciones') && datos.edicion.plantilla === 'trineo' && <div hidden={!visible('aportaciones')}><GestionCartasTrineo idEdicion={edicion.id_edicion} onActualizar={recargar} /></div>}
      {montar('asistencia') && datos.edicion.requiere_registro && <details hidden={!visible('asistencia')} open={estaAbierta('asistencia')} onToggle={alternar('asistencia')} className="rounded-xl border border-slate-400/25 p-4"><summary className="cursor-pointer font-bold">Pase de lista</summary>{(seccion!=='todo' || secciones.asistencia) && <div className="pt-5"><PaseListaActividad key={edicion.id_edicion} edicion={datos.edicion}/></div>}</details>}
      {montar('participantes') && datos.edicion.requiere_registro && <details hidden={!visible('participantes')} open={estaAbierta('participantes')} onToggle={alternar("participantes")} className="rounded-xl border border-slate-400/25 p-4"><summary className="cursor-pointer font-bold">Lista de participantes y tallas de camisa</summary>{(seccion!=='todo' || secciones.participantes) && <div className="pt-5"><ListaParticipantesActividad
          key={edicion.id_edicion}
          registros={datos.registros}
          edicion={datos.edicion}
          licenciaturas={licenciaturas}
          cartas={cartasGestion.datos?.cartas || []}
          cartasCargando={cartasGestion.cargando}
          errorCartas={cartasGestion.error}
          recargarCartas={cartasGestion.recargar}
          editableCartas={cartasGestion.datos?.editable !== false}
          puedeBorrarRegistros={[3,7].includes(usuario.id_rol)}
          onOperar={operar}
          onActualizar={recargar}
        /></div>}</details>}
      {montar('aportaciones') && <details hidden={!visible('aportaciones')} open={estaAbierta('aportes')} onToggle={alternar("aportes")} className="rounded-xl border border-slate-400/25 p-4"><summary className="cursor-pointer font-bold">Aportaciones para la actividad</summary>{(seccion!=='todo' || secciones.aportes) && <div className="space-y-4 pt-5"><h3 className="text-xl font-bold">Catálogo de aportaciones para la actividad</h3><p className={'text-sm ' + tema.subtitle}>Los cambios del catálogo conservan las condiciones de los compromisos existentes. El catálogo publicado lo actualiza Rectoría.</p>
        {datos.catalogo.map((opcion) => <div className="space-y-2 border-b border-slate-500/20 pb-4" key={opcion.id_opcion}><p className="font-semibold">{opcion.nombre} · mínimo {Number(opcion.cantidad_minima)} {opcion.unidad} · {opcion.activa ? 'Disponible' : 'Retirada'}</p><p className={'text-sm ' + tema.subtitle}>{opcion.descripcion}</p>{editarCatalogo && <div className="flex flex-wrap gap-3"><BotonAccion variant="outline" size="sm" onClick={() => setOpcionEditada(opcion)}>Editar opción</BotonAccion><BotonAccion variant="outline" size="sm" onClick={() => operar(() => actividadService.guardarOpcion(edicion.id_edicion, opcion.id_opcion, { activa: !opcion.activa }))}>{opcion.activa ? 'Retirar del catálogo' : 'Volver a ofrecer'}</BotonAccion></div>}</div>)}
        {editarCatalogo && <FormularioOpcionAporte key={opcionEditada?.id_opcion || 'nueva'} idEdicion={edicion.id_edicion} opcion={opcionEditada} onCancelar={opcionEditada ? () => setOpcionEditada(null) : undefined} onGuardado={() => { setOpcionEditada(null); recargar(); }} />}
      </div>}</details>}
      {montar('fotografias') && <details hidden={!visible('fotografias')} open={estaAbierta('fotos')} onToggle={alternar("fotos")} className="rounded-xl border border-slate-400/25 p-4"><summary className="cursor-pointer font-bold">Fotografías · {datos.fotos.filter((foto)=>foto.estado==='pendiente').length} por revisar</summary>{(seccion!=='todo' || secciones.fotos) && <div className="pt-5"><GestorFotosActividad edicion={datos.edicion} fotos={datos.fotos} puedeAprobar={puedeAprobar} onActualizar={(texto) => { setMensaje(texto); recargar(); }} /></div>}</details>}
      {seccion==='participantes' && !datos.edicion.requiere_registro && <p className={tema.subtitle}>Esta edición no requiere inscripciones.</p>}
      {seccion==='aportaciones' && <section aria-label="Recepción de aportaciones" className="space-y-4">
        <h3 className="text-xl font-bold">Recepción de aportaciones para la actividad</h3>
        {!registrosConAportaciones.length && <p className={tema.subtitle}>No hay aportaciones comprometidas.</p>}
        {registrosConAportaciones.map((registro)=><article key={registro.id_registro} className="space-y-3 rounded-xl border border-slate-400/25 p-4">
          <h4 className="font-bold">{registro.nombre_completo} · {registro.matricula}</h4>
          {registro.aportaciones.filter((aporte) => !aporte.es_regalo_carta).map((aporte)=><div key={aporte.id_aportacion} className="flex flex-wrap items-center gap-3 text-sm">
            <span>{aporte.nombre}: {Number(aporte.cantidad)} {aporte.unidad} · {aporte.estado}</span>
            {aporte.estado==='comprometida' && registro.estado==='confirmado' && <BotonAccion size="sm" variant="outline" onClick={()=>operar(()=>actividadService.recibirAportacion(aporte.id_aportacion))}>Confirmar recepción de aportación</BotonAccion>}
          </div>)}
        </article>)}
      </section>}
      {seccion==='todo' && [3,7].includes(usuario.id_rol) && ['trineo','misiones'].includes(datos.edicion.plantilla) && <TrasladoActividad edicion={datos.edicion} onActualizar={recargar}/>}
    </fieldset>
  </div>;
}

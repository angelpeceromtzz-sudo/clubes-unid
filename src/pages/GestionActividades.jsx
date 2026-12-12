import { OperacionEdicionActividad } from '../components/actividades/OperacionEdicionActividad';
import { FormularioEdicionActividad } from '../components/actividades/WizardEdicionActividad';
import { DetalleRevisionActividad } from '../components/actividades/DetalleRevisionActividad';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { useAutenticacion } from '../contexts/AuthContext';
import { useActividadRecurso } from '../hooks/useActividadRecurso';
import { NavegacionActividades, EstadoActividad, FechaActividad } from '../components/actividades/ActividadUI';
import { FormularioActividad } from '../components/actividades/EditoresActividad';
import { BotonAccion } from '../components/ui/BotonAccion';
import { Spinner } from '../components/ui/Spinner';
import { GestionFotosClub } from '../components/actividades/GestionCatalogoExtra';
import { ROLES_CREAN_ACTIVIDADES } from '../../shared/actividades';
import { filtrarCatalogoGestion, seleccionarEdicionGestion, tieneRevisionPendiente } from '../utils/catalogoGestion';

export function GestionActividades({onLoginClick,integrada=false,tipoFijo,soloDetalle=false,estadoInicial='todos'}) {
  const {usuario,authReady}=useAutenticacion();
  const [parametros]=useSearchParams();
  const modoAsignadas=parametros.get('asignadas')==='1';
  const {datos,error,cargando,recargar}=useActividadRecurso(usuario ? '/gestion'+(modoAsignadas ? '?asignadas=1' : '') : null,usuario?.id_usuario || usuario?.id,true);
  const {tema,cardCls,inputCls,modoOscuro}=useTheme();
  const [seleccion,setSeleccion]=useState(Number(parametros.get('registro')) || null);
  const [seleccionEdicion,setSeleccionEdicion]=useState(null);
  const [seccionActiva,setSeccionActiva]=useState('ediciones');
  const [seccionesVisitadas,setSeccionesVisitadas]=useState(()=>new Set(['ediciones']));
  const [informacionAbierta,setInformacionAbierta]=useState(false);
  const selectorVistasRef=useRef(null);
  const [filtroTipo,setFiltroTipo]=useState('todos');
  const [filtroEstado,setFiltroEstado]=useState(estadoInicial);
  const [creando,setCreando]=useState(!soloDetalle && parametros.get('crear')==='1');
  const puedeCrearActividad=ROLES_CREAN_ACTIVIDADES.includes(usuario?.id_rol) && Boolean(datos?.puede_crear);
  const mostrarCreacion=creando && puedeCrearActividad && !modoAsignadas;
  const [editor,setEditor]=useState(null);
  const [pendiente,setPendiente]=useState(false);
  const [errorOperacion,setErrorOperacion]=useState('');
  const [mensaje,setMensaje]=useState('');
  const tipoVisible=modoAsignadas ? 'actividad' : tipoFijo || filtroTipo;
  const visibles=filtrarCatalogoGestion(datos?.actividades || [],datos?.ediciones || [],tipoVisible,filtroEstado);
  const actividad=visibles.find((item)=>item.id_actividad===seleccion) || (!soloDetalle && visibles[0]);
  const ediciones=(datos?.ediciones || []).filter((item)=>item.id_actividad===actividad?.id_actividad);
  const edicion=seleccionarEdicionGestion(ediciones,seleccionEdicion,filtroEstado==='pendiente');
  const seccionesActividad=[
    {id:'ediciones',etiqueta:'Vista previa'},
    ...(edicion?.requiere_registro ? [
      {id:'participantes',etiqueta:'Participantes'},
      {id:'asistencia',etiqueta:'Asistencia'},
    ] : []),
    {id:'fotografias',etiqueta:'Fotos'},
    {id:'aportaciones',etiqueta:'Aportaciones'},
  ];
  const seccionMostrada=seccionesActividad.some((seccion)=>seccion.id===seccionActiva) ? seccionActiva : 'ediciones';
  useEffect(()=>{
    const selector=selectorVistasRef.current;
    const activa=selector?.querySelector('[aria-selected="true"]');
    if(!selector || !activa) return;
    const limites=selector.getBoundingClientRect();
    const limitesActiva=activa.getBoundingClientRect();
    const centroActiva=selector.scrollLeft+limitesActiva.left-limites.left+limitesActiva.width/2;
    const desplazamiento=Math.max(0,Math.min(centroActiva-selector.clientWidth/2,selector.scrollWidth-selector.clientWidth));
    if(Math.abs(desplazamiento-selector.scrollLeft)>1) selector.scrollTo({left:desplazamiento,behavior:'smooth'});
  },[seccionMostrada]);
  const Contenedor=integrada ? 'section' : 'main';
  const Titulo=integrada ? 'h2' : 'h1';
  async function operar(trabajo,confirmacion='Cambios guardados.') {
    if(pendiente) return;
    setPendiente(true);setErrorOperacion('');setMensaje('');
    try{await trabajo();setMensaje(confirmacion);recargar();}catch(fallo){setErrorOperacion(fallo.mensajeServidor || fallo.message);}finally{setPendiente(false);}
  }
  function elegir(id){setSeleccion(id);setSeleccionEdicion(null);setEditor(null);setSeccionActiva('ediciones');setSeccionesVisitadas(new Set(['ediciones']));setInformacionAbierta(false);setErrorOperacion('');setMensaje('');}
  function cambiarSeccion(id){setSeccionActiva(id);setSeccionesVisitadas((actuales)=>new Set([...actuales,id]));}
  function navegarPestanas(evento){
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(evento.key)) return;
    evento.preventDefault();
    const indice=seccionesActividad.findIndex((seccion)=>seccion.id===seccionMostrada);
    const siguiente=evento.key==='Home' ? 0 : evento.key==='End' ? seccionesActividad.length-1 : (indice+(evento.key==='ArrowRight' ? 1 : -1)+seccionesActividad.length)%seccionesActividad.length;
    const seccion=seccionesActividad[siguiente];
    cambiarSeccion(seccion.id);
    document.getElementById('pestana-gestion-'+seccion.id)?.focus();
  }
  function actualizar(confirmacion='Cambios guardados.'){setMensaje(confirmacion);recargar();}
  return <Contenedor className={integrada ? 'space-y-6 min-w-0' : 'max-w-7xl mx-auto px-6 py-10 space-y-6'}>
    {!integrada && <NavegacionActividades/>}
    {!editor && <header className="space-y-2"><Titulo className={'text-3xl font-black '+tema.title}>{modoAsignadas ? 'Administrar actividad asignada' : soloDetalle ? 'Publicación del club' : usuario?.id_rol===4 ? 'Revisión de actividades' : tipoFijo==='actividad' ? 'Gestionar actividades' : 'Clubes y actividades'}</Titulo>{soloDetalle && <p className={'text-sm '+tema.subtitle}>Consulta su presentación y administra las fotografías.</p>}</header>}
    {mensaje && <p role="status" className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">{mensaje}</p>}
    {!authReady || cargando ? <Spinner/> : !usuario ? <BotonAccion onClick={onLoginClick}>Iniciar sesión</BotonAccion> : error ? <div role="alert"><p>{error}</p><BotonAccion onClick={recargar}>Volver a intentar</BotonAccion></div> : <>
      {!editor && !mostrarCreacion && !soloDetalle && !modoAsignadas && <div aria-label="Acciones y filtros del catálogo" className="flex flex-wrap items-center gap-3">
        {!tipoFijo && <select id="filtro-tipo-catalogo" aria-label="Filtrar por tipo" className={inputCls+' h-11 w-full cursor-pointer sm:w-52'} value={filtroTipo} onChange={(evento)=>{setFiltroTipo(evento.target.value);elegir(null);}}><option value="todos">Todos los tipos</option><option value="club">Clubes</option><option value="actividad">Actividades</option></select>}
        <select id="filtro-publicacion-catalogo" aria-label="Filtrar por publicación" className={inputCls+' h-11 w-full cursor-pointer sm:w-52'} value={filtroEstado} onChange={(evento)=>{setFiltroEstado(evento.target.value);elegir(null);}}><option value="todos">Todos los estados</option><option value="borrador">Borrador</option><option value="pendiente">En revisión</option><option value="publicada">Publicada</option><option value="rechazada">Con observaciones</option><option value="archivada">Archivada</option></select>
        {puedeCrearActividad && <BotonAccion className="h-11 w-full !rounded-lg sm:w-auto sm:min-w-44" onClick={()=>setCreando(true)}>{datos.puede_crear_club && tipoFijo!=='actividad' ? 'Crear club o actividad' : 'Nueva actividad'}</BotonAccion>}
      </div>}
      {errorOperacion && <p role="alert" className="text-red-600 dark:text-red-400">{errorOperacion}</p>}
      {mostrarCreacion ? <section className={'max-w-3xl rounded-2xl border p-6 space-y-5 '+cardCls}><h3 className="text-xl font-bold">Información general</h3><p className={'text-sm '+tema.subtitle}>Describe la actividad para mostrarla en Oferta.</p><FormularioActividad tipoInicial={datos.puede_crear_club && tipoFijo!=='actividad' && parametros.get('tipo')==='club' ? 'club' : 'actividad'} puedeCrearClub={datos.puede_crear_club && tipoFijo!=='actividad'} puedePublicar={datos.puede_publicar_actividades} onCancelar={()=>setCreando(false)} onGuardado={(id,confirmacion)=>{elegir(id);setCreando(false);setFiltroTipo('todos');setFiltroEstado('todos');actualizar(confirmacion);}}/></section> : !actividad ? <p className={tema.subtitle}>{filtroEstado==='pendiente' ? 'No hay publicaciones ni ediciones pendientes de revisión.' : 'No hay registros que coincidan con los filtros.'}</p> : <div className={editor || soloDetalle ? 'max-w-3xl mx-auto w-full' : 'grid gap-6 xl:grid-cols-[220px_minmax(0,1fr)]'}>
        {!editor && !soloDetalle && <aside aria-label="Seleccionar actividad" className="flex min-w-0 gap-3 overflow-x-auto pb-2 xl:block xl:space-y-3">{visibles.map((item)=>{
          const pendientes=(datos.ediciones || []).filter((candidata)=>candidata.id_actividad===item.id_actividad && tieneRevisionPendiente(candidata)).length;
          const seleccionada=item.id_actividad===actividad.id_actividad;
          return <button type="button" key={item.id_actividad} aria-pressed={seleccionada} onClick={()=>elegir(item.id_actividad)} className={'block w-52 shrink-0 cursor-pointer rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 xl:w-full '+cardCls+(seleccionada ? ' !border-amber-400/50' : '')}>
            <span className="mb-1 block text-xs uppercase">{item.tipo==='club' ? 'Club' : 'Actividad'}</span>
            <span className="mb-2 block font-bold">{item.nombre}</span><EstadoActividad estado={item.estado_propuesta || item.estado}/>{pendientes>0 && <span className="mt-2 block text-xs font-semibold text-amber-700 dark:text-amber-300">{pendientes} {pendientes===1 ? 'edición por revisar' : 'ediciones por revisar'}</span>}
          </button>;
        })}</aside>}
        <div className="min-w-0 space-y-6">
          {editor ? <section className={'rounded-2xl border p-5 sm:p-7 space-y-5 '+cardCls}><h3 className="text-2xl font-bold">{editor==='nueva' ? 'Nueva edición' : 'Editar edición'}</h3><FormularioEdicionActividad key={actividad.id_actividad+':'+(editor==='nueva' ? 'nueva' : edicion.id_edicion)} actividad={actividad} edicion={editor==='nueva' ? null : edicion} puedePublicar={datos.puede_publicar_ediciones} onCancelar={()=>setEditor(null)} onGuardado={(id,confirmacion)=>{setSeleccionEdicion(id);setEditor(null);setFiltroEstado('todos');setSeccionActiva('ediciones');setSeccionesVisitadas((actuales)=>new Set([...actuales,'ediciones']));actualizar(confirmacion);}}/></section> : <>
           {actividad.tipo==='club' ? <>
            <DetalleRevisionActividad key={actividad.id_actividad} actividad={actividad} puedeAprobar={datos.puede_aprobar} puedePublicar={datos.puede_publicar_actividades && actividad.tipo==='actividad'} puedeAsignar={datos.puede_asignar && (actividad.tipo!=='club' || datos.puede_crear_club)} puedeBorrar={[3,4,7].includes(usuario?.id_rol)} pendiente={pendiente} operar={operar} onActualizar={actualizar}/>
            <section className={'rounded-2xl border p-5 sm:p-7 '+cardCls}><GestionFotosClub key={actividad.id_club} club={actividad} puedeAprobar={datos.puede_aprobar}/></section>
          </> : <>
            <section aria-label="Información de la actividad" className={'overflow-hidden rounded-2xl border '+cardCls}>
              <details open={informacionAbierta} onToggle={(evento)=>setInformacionAbierta(evento.currentTarget.open)}>
                <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 p-4 transition-colors hover:bg-amber-400/5 sm:px-5">
                  <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Actividad</p><h3 className={'truncate text-lg font-black '+tema.title}>{actividad.nombre}</h3><p className={'text-sm '+tema.subtitle}>Responsable: {actividad.responsable_nombre || 'Sin asignar'}</p></div>
                  <div className="flex items-center gap-3"><EstadoActividad estado={actividad.estado_propuesta || actividad.estado}/><span className="text-sm font-semibold text-amber-700 dark:text-amber-300">{informacionAbierta ? 'Ocultar información' : 'Ver información general'}</span></div>
                </summary>
                <div className="border-t border-slate-200 p-4 dark:border-slate-700/50 sm:p-5">
                  <DetalleRevisionActividad key={actividad.id_actividad} actividad={actividad} puedeAprobar={datos.puede_aprobar} puedePublicar={datos.puede_publicar_actividades} puedeAsignar={datos.puede_asignar} puedeBorrar={[3,4,7].includes(usuario?.id_rol)} pendiente={pendiente} operar={operar} onActualizar={actualizar} compacta/>
                </div>
              </details>
            </section>
            <section aria-label="Ediciones y herramientas" className={'space-y-5 rounded-2xl border p-4 sm:p-6 '+cardCls}>
            <section aria-label="Seleccionar edición" className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><h3 className={'text-xl font-black '+tema.title}>Ediciones</h3><p className={'text-sm '+tema.subtitle}>Elige una edición para ver sus herramientas.</p></div>
                <BotonAccion variant="outline" disabled={actividad.estado==='archivada'} onClick={()=>{setMensaje('');setEditor('nueva');}}>Agregar edición</BotonAccion>
              </div>
              {ediciones.length ? <div className="flex min-w-0 gap-3 overflow-x-auto pb-2 xl:flex-wrap xl:overflow-visible">
                {ediciones.map((item)=>{
                  const seleccionada=edicion?.id_edicion===item.id_edicion;
                  return <button type="button" key={item.id_edicion} aria-pressed={seleccionada} onClick={()=>{setSeleccionEdicion(item.id_edicion);cambiarSeccion('ediciones');}} className={'w-60 shrink-0 cursor-pointer space-y-2 rounded-2xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 xl:w-64 '+cardCls+(seleccionada ? ' !border-amber-400/50' : '')}>
                    <span className={'block font-bold '+tema.title}>{item.nombre}</span>
                    <span className={'block text-xs '+tema.subtitle}><FechaActividad fecha={item.fecha_inicio}/></span>
                    <EstadoActividad estado={item.estado_propuesta || item.estado}/>
                  </button>;
                })}
              </div> : <p className={'rounded-2xl border p-4 text-sm '+cardCls+' '+tema.subtitle}>Todavía no hay ediciones. Agrega la primera para configurar fechas, inscripciones y asistencia.</p>}
            </section>
            <div className={'sticky top-16 z-30 -mx-4 min-w-0 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6 '+(modoOscuro ? 'bg-[#0e162c]' : 'bg-white')}>
              <div ref={selectorVistasRef} className={'min-w-0 overflow-x-auto overscroll-x-contain scroll-smooth snap-x snap-proximity touch-pan-x rounded-xl border p-1 '+(modoOscuro ? 'border-slate-800 bg-[#18223f]/60' : 'border-slate-200 bg-slate-100')}>
                <div className="flex w-max min-w-full gap-1" role="tablist" aria-label="Secciones de gestión de actividad" aria-orientation="horizontal">
                  {seccionesActividad.map((seccion)=><button key={seccion.id} type="button" id={'pestana-gestion-'+seccion.id} role="tab" aria-selected={seccionMostrada===seccion.id} aria-controls="panel-gestion-actividad" tabIndex={seccionMostrada===seccion.id ? 0 : -1} onClick={()=>cambiarSeccion(seccion.id)} onKeyDown={navegarPestanas} className={'min-h-11 shrink-0 snap-start cursor-pointer whitespace-nowrap rounded-lg border border-transparent px-4 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 sm:min-w-[7.25rem] sm:flex-1 sm:px-3 '+(seccionMostrada===seccion.id ? 'font-semibold text-amber-700 dark:text-amber-300' : modoOscuro ? 'text-slate-300 hover:bg-amber-400/5 hover:text-white' : 'text-slate-600 hover:bg-amber-400/5 hover:text-slate-900')}>
                    {seccion.etiqueta}
                  </button>)}
                </div>
              </div>
            </div>
            <section id="panel-gestion-actividad" role="tabpanel" aria-label={'Contenido de '+seccionesActividad.find((seccion)=>seccion.id===seccionMostrada)?.etiqueta} tabIndex={0} className="min-w-0">
              {edicion && seccionesVisitadas.size>0 && <div>
                <OperacionEdicionActividad key={edicion.id_edicion+':'+edicion.actualizado_en} actividad={actividad} edicion={edicion} puedeAprobar={datos.puede_aprobar} puedeAprobarEdicion={datos.puede_aprobar_ediciones} puedePublicar={datos.puede_publicar_ediciones} puedeBorrar={[3,4,7].includes(usuario?.id_rol)} operarRevision={operar} pendienteRevision={pendiente} seccion={seccionMostrada} seccionesVisitadas={seccionesVisitadas} onEditarEdicion={()=>{setMensaje('');setEditor('editar');}}/>
              </div>}
              {!edicion && <div className={'rounded-xl border border-slate-200 p-4 dark:border-slate-700/50 '+tema.subtitle}>Selecciona o agrega una edición para ver su vista previa y herramientas.</div>}
            </section>
            </section>
          </>}
          </>}
        </div>
      </div>}
    </>}
  </Contenedor>;
}

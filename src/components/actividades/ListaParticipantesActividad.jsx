import { useState } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { actividadService } from '../../services/actividad.service';
import { useAdminSecret } from '../../contexts/AdminSecretContext';
import { BotonAccion } from '../ui/BotonAccion';
import { EncabezadoParticipante } from './ActividadUI';
import { DatosRegistroMisiones } from './RegistroMisiones';
import { ResumenCartaTrineo } from './CartaTrineo';
import { ResumenCamisaTrineo } from './ResumenCamisaTrineo';
import { AsignarCartaRegistro } from './AsignarCartaRegistro';

const TAMANO_PAGINA = 25;

const filtros = [
  { id: 'todos', etiqueta: 'Todos', coincide: () => true },
  { id: 'confirmado', etiqueta: 'Confirmados', coincide: (registro) => registro.estado === 'confirmado' },
  { id: 'pendiente', etiqueta: 'Pendientes', coincide: (registro) => registro.estado === 'pendiente_completar' },
  { id: 'cancelado', etiqueta: 'Cancelados', coincide: (registro) => registro.estado === 'cancelado' },
];

function accionesPendientes(registro) {
  if (registro.estado !== 'confirmado') return 0;
  const regaloPendiente = registro.carta?.estado === 'reservada' ? 1 : 0;
  const aportacionesPendientes = (registro.aportaciones || []).filter((aporte) => !aporte.es_regalo_carta && aporte.estado === 'comprometida').length;
  return regaloPendiente + aportacionesPendientes;
}

export function ListaParticipantesActividad({
  registros = [],
  edicion,
  licenciaturas = [],
  cartas,
  cartasCargando,
  errorCartas,
  recargarCartas,
  editableCartas,
  puedeBorrarRegistros = false,
  onOperar,
  onActualizar,
}) {
  const { tema, inputCls, modoOscuro, cardCls } = useTheme();
  const { solicitarAdminSecret } = useAdminSecret();
  const tieneCamisa = (edicion?.campos_registro || []).some((campo) => campo.clave === 'talla');
  const superficieSeccion = modoOscuro ? 'border-slate-700/50 bg-transparent' : 'border-slate-200 bg-transparent';
  const tituloSeccion = modoOscuro ? 'text-amber-300' : 'text-amber-800';
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('todos');
  const [cantidadVisible, setCantidadVisible] = useState(TAMANO_PAGINA);
  const [aperturas, setAperturas] = useState({});
  const filtroActivo = filtros.find((opcion) => opcion.id === filtro) || filtros[0];
  const consulta = busqueda.trim().toLocaleLowerCase('es-MX');
  const filtrados = registros.filter((registro) => {
    const texto = [registro.nombre_completo, registro.matricula, registro.correo, registro.telefono, registro.folio]
      .filter(Boolean)
      .join(' ')
      .toLocaleLowerCase('es-MX');
    return filtroActivo.coincide(registro) && texto.includes(consulta);
  });
  const visibles = filtrados.slice(0, cantidadVisible);
  const conteos = Object.fromEntries(filtros.map((opcion) => [opcion.id, registros.filter(opcion.coincide).length]));
  // Mantener el conjunto de registros confirmados en una variable local y
  // estable: la vista de gestión se monta al abrir una actividad y no debe
  // depender de una variable que pertenecía al componente anterior.
  const vigentes = registros.filter((registro) => registro.estado === 'confirmado');
  const tallas = vigentes.reduce((resultado, registro) => {
    const talla = registro.respuestas?.talla || registro.pedido?.lineas?.find((linea) => linea.talla)?.talla;
    if (talla) resultado[talla] = (resultado[talla] || 0) + 1;
    return resultado;
  }, {});

  function cambiarBusqueda(valor) {
    setBusqueda(valor);
    setCantidadVisible(TAMANO_PAGINA);
  }

  function cambiarFiltro(valor) {
    setFiltro(valor);
    setCantidadVisible(TAMANO_PAGINA);
  }

  function cambiarApertura(id, abierta) {
    setAperturas((actual) => ({ ...actual, [id]: abierta }));
  }

  function cambiarTodas(abierta) {
    setAperturas((actual) => ({
      ...actual,
      ...Object.fromEntries(visibles.map((registro) => [registro.id_registro, abierta])),
    }));
  }

  async function borrarRegistro(registro) {
    const password = await solicitarAdminSecret({
      titulo: 'Borrar inscripción',
      descripcion: `Se borrará definitivamente el registro de ${registro.nombre_completo}${registro.folio ? ` (folio ${registro.folio})` : ''}, junto con su asistencia, aportaciones y archivos asociados. La carta asignada volverá a estar disponible; si ya fue entregada, quedará inactiva. Esta acción no se puede deshacer.`,
      textoConfirmar: 'Borrar registro',
      variante: 'danger',
    });
    if (password === null) return;
    await onOperar(() => actividadService.borrarRegistroActividad(edicion.id_edicion, registro.id_registro, password));
  }

  return <section aria-label="Lista de participantes" className="min-w-0 space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <h3 className="text-xl font-bold">Lista de participantes</h3>
        <p className={'break-words text-sm ' + tema.subtitle} aria-live="polite">
          {registros.length} participantes · {conteos.confirmado} confirmados · {conteos.pendiente} pendientes · {conteos.cancelado} cancelados
        </p>
      </div>
      {visibles.length > 0 && <div className="flex max-w-full flex-wrap gap-2">
        <BotonAccion type="button" size="sm" variant="outline" className="max-w-full" onClick={() => cambiarTodas(true)}>Expandir visibles</BotonAccion>
        <BotonAccion type="button" size="sm" variant="outline" className="max-w-full" onClick={() => cambiarTodas(false)}>Plegar visibles</BotonAccion>
      </div>}
    </div>

    {tieneCamisa && <section aria-label="Conteo de tallas de camisa" className="space-y-2">
      <h4 className="text-sm font-bold">Conteo de tallas de camisa</h4>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {Object.entries(tallas).length
          ? Object.entries(tallas).map(([talla, total]) => <div key={talla} className={'rounded-lg border px-3 py-2 ' + superficieSeccion}>
            <span className={'block text-xs ' + tema.subtitle}>Talla {talla}</span>
            <strong className="text-lg text-amber-600 dark:text-amber-300">{total}</strong>
            <span className={'ml-1 text-xs ' + tema.subtitle}>{total === 1 ? 'participante' : 'participantes'}</span>
          </div>)
          : <p className={'text-sm ' + tema.subtitle}>No hay tallas registradas.</p>}
      </div>
    </section>}

    <div className="space-y-3">
      <label className="block text-sm font-semibold">
        Buscar participante
        <span className="mt-1 flex min-w-0 flex-wrap gap-2">
          <input type="search" aria-label="Buscar por nombre, matrícula, correo, teléfono o folio" className={inputCls + ' min-w-0 flex-1'} value={busqueda} onChange={(evento) => cambiarBusqueda(evento.target.value)} placeholder="Nombre, matrícula, correo, teléfono o folio" />
          {busqueda && <BotonAccion type="button" variant="outline" size="sm" className="shrink-0" onClick={() => cambiarBusqueda('')}>Limpiar</BotonAccion>}
        </span>
      </label>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar participantes por estado">
        {filtros.map((opcion) => <button
          key={opcion.id}
          type="button"
          aria-pressed={filtro === opcion.id}
          onClick={() => cambiarFiltro(opcion.id)}
          className={'cursor-pointer rounded-full border px-3 py-1.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ' + (filtro === opcion.id ? 'border-amber-500 bg-amber-400/15 text-amber-800 dark:text-amber-200' : 'border-slate-400/30 hover:border-amber-400')}
        >{opcion.etiqueta} <span aria-label={`${conteos[opcion.id]} participantes`}>({conteos[opcion.id]})</span></button>)}
      </div>
    </div>

    {!registros.length
      ? <p className={tema.subtitle}>Aún no hay participantes en esta edición.</p>
      : !filtrados.length
        ? <p className={tema.subtitle}>No hay participantes que coincidan con la búsqueda y el filtro seleccionados.</p>
        : <div className="space-y-3">
          <p role="status" className={'text-xs ' + tema.subtitle}>Mostrando {visibles.length} de {filtrados.length} participantes</p>
          {visibles.map((registro) => {
            const pendientes = accionesPendientes(registro);
            const requiereAtencion = registro.estado === 'pendiente_completar' || pendientes > 0;
            const abierta = aperturas[registro.id_registro] ?? requiereAtencion;
            const aportaciones = (registro.aportaciones || []).filter((aporte) => !aporte.es_regalo_carta);
            const campoCamisa = (edicion.campos_registro || []).find((campo) => campo.clave === 'talla');
            const talla = registro.respuestas?.talla || registro.pedido?.lineas?.find((linea) => linea.talla)?.talla;
            const estadoCarta = registro.carta?.estado === 'reservada' ? 'reservada' : registro.carta?.estado === 'entregada' ? 'recibida' : registro.carta?.estado;
            const resumen = [
              talla && `Talla ${talla}`,
              registro.carta ? `Carta #${registro.carta.id_carta} · ${estadoCarta}` : edicion.plantilla === 'trineo' ? 'Sin carta asignada' : null,
              aportaciones.length ? `${aportaciones.length} ${aportaciones.length === 1 ? 'aportación' : 'aportaciones'}` : null,
            ].filter(Boolean);
            const mostrarCamisa = Boolean(campoCamisa || registro.pedido?.tipo === 'camisa_trineo');
            const mostrarCartas = edicion.plantilla === 'trineo' || registro.carta || registro.historial_cartas?.length;
            return <details
              key={registro.id_registro}
              open={abierta}
              onToggle={(evento) => cambiarApertura(registro.id_registro, evento.currentTarget.open)}
              className={'relative rounded-xl ' + cardCls}
            >
              <summary className={'cursor-pointer list-none rounded-xl p-4 transition hover:bg-amber-400/10 focus-visible:outline-2 focus-visible:outline-amber-400 [&::-webkit-details-marker]:hidden ' + (puedeBorrarRegistros ? 'pr-14' : '')}>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="min-w-0 flex-1"><EncabezadoParticipante registro={registro} /></div>
                  {pendientes > 0 && <span className="shrink-0 whitespace-nowrap rounded-full bg-amber-400/20 px-2.5 py-1 text-xs font-bold text-amber-800 dark:text-amber-200">
                    {pendientes} {pendientes === 1 ? 'acción pendiente' : 'acciones pendientes'}
                  </span>}
                </div>
              </summary>
              {puedeBorrarRegistros && <button
                type="button"
                className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full text-lg leading-none text-red-600 hover:bg-red-500/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 dark:text-red-400"
                aria-label={'Borrar registro de ' + registro.nombre_completo}
                title="Borrar registro"
                onClick={() => borrarRegistro(registro)}
              >×</button>}
              <div className="min-w-0 space-y-4 border-t border-slate-400/20 p-4">
                {resumen.length > 0 && <div aria-label="Resumen del participante" className="flex flex-wrap gap-2">
                  {resumen.map((dato) => <span key={dato} className="rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-1 text-xs font-medium text-amber-800 dark:text-amber-200">{dato}</span>)}
                </div>}

                <div className="min-w-0 space-y-3">
                  <section aria-label="Datos del registro" className={'min-w-0 rounded-lg border p-3 ' + superficieSeccion}>
                    <h4 className={'mb-2 text-xs font-bold uppercase tracking-wide ' + tituloSeccion}>Datos del registro</h4>
                    {registro.misiones_snapshot
                      ? <DatosRegistroMisiones registro={registro} edicion={edicion} licenciaturas={licenciaturas} mostrarAportaciones={false} />
                      : <dl className="grid min-w-0 gap-3 sm:grid-cols-2">{(registro.formulario_snapshot || []).map((campo) => <div key={campo.clave} className="min-w-0">
                        <dt className={'break-words text-xs ' + tema.subtitle}>{campo.etiqueta}</dt>
                        <dd className="break-words text-sm">{campo.tipo === 'licenciatura'
                          ? licenciaturas.find((item) => item.id_licenciatura === Number(registro.respuestas?.[campo.clave]))?.nombre || 'Sin especificar'
                          : registro.respuestas?.[campo.clave] ?? 'Sin especificar'}</dd>
                      </div>)}</dl>}
                  </section>

                  {mostrarCamisa && <section aria-label="Camisa" className={'min-w-0 rounded-lg border p-3 ' + superficieSeccion}>
                    <h4 className={'mb-2 text-xs font-bold uppercase tracking-wide ' + tituloSeccion}>Camisa</h4>
                    <ResumenCamisaTrineo esTrineo={edicion.plantilla === 'trineo'} pedido={registro.pedido} campo={campoCamisa} mostrarImagen={false} enLista />
                  </section>}

                  {mostrarCartas && <section aria-label="Carta del Trineo" className={'min-w-0 space-y-3 rounded-lg border p-3 ' + superficieSeccion}>
                    <h4 className={'text-xs font-bold uppercase tracking-wide ' + tituloSeccion}>Trineo</h4>
                    <ResumenCartaTrineo carta={registro.carta} onRecibir={registro.estado === 'confirmado' && registro.carta?.estado === 'reservada' ? () => onOperar(() => actividadService.recibirRegaloCarta(registro.carta.id_reserva)) : undefined} enLista />
                    {edicion.plantilla === 'trineo' && registro.estado !== 'cancelado' && <AsignarCartaRegistro
                      key={registro.id_registro + ':' + (registro.carta?.id_carta || 'sin')}
                      idEdicion={edicion.id_edicion}
                      registro={registro}
                      cartas={cartas || []}
                      cartasCargando={cartasCargando}
                      errorCartas={errorCartas}
                      recargarCartas={recargarCartas}
                      editable={editableCartas}
                      onGuardado={onActualizar}
                      enLista
                    />}
                    {edicion.plantilla === 'trineo' && !registro.carta && <p className="break-words text-sm text-amber-700 dark:text-amber-300">Registro anterior sin carta vinculada.</p>}
                    {registro.historial_cartas?.length > 0 && <details>
                      <summary className="cursor-pointer text-sm font-semibold">Historial de cartas liberadas</summary>
                      <div className="space-y-3 pt-3">{registro.historial_cartas.map((carta) => <ResumenCartaTrineo key={carta.id_reserva} carta={carta} enLista />)}</div>
                    </details>}
                  </section>}

                  {aportaciones.length > 0 && <section aria-label="Aportaciones" className={'min-w-0 space-y-2 rounded-lg border p-3 ' + superficieSeccion}>
                    <h4 className={'text-xs font-bold uppercase tracking-wide ' + tituloSeccion}>Aportaciones</h4>
                    {aportaciones.map((aporte) => <div key={aporte.id_aportacion} className="flex min-w-0 flex-wrap items-center gap-3 text-sm">
                      <span className="min-w-0 break-words">{aporte.nombre}: {Number(aporte.cantidad)} {aporte.unidad} · {aporte.estado}</span>
                      {aporte.estado === 'comprometida' && registro.estado === 'confirmado' && <BotonAccion type="button" size="sm" variant="outline" onClick={() => onOperar(() => actividadService.recibirAportacion(aporte.id_aportacion))}>Confirmar recepción de aportación</BotonAccion>}
                    </div>)}
                  </section>}
                </div>
              </div>
            </details>;
          })}
          {visibles.length < filtrados.length && <div className="flex justify-center">
            <BotonAccion type="button" variant="outline" onClick={() => setCantidadVisible((actual) => actual + TAMANO_PAGINA)}>Mostrar 25 más</BotonAccion>
          </div>}
        </div>}
  </section>;
}

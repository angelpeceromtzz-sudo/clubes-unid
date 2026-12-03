import { useState } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { actividadService } from '../../services/actividad.service';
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
  onOperar,
  onActualizar,
}) {
  const { tema, inputCls } = useTheme();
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
  const plegadasPorDefecto = registros.length > 10;
  const confirmados = registros.filter((registro) => registro.estado === 'confirmado');
  const tallas = confirmados.reduce((resultado, registro) => {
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

  return <section aria-label="Lista de participantes" className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h3 className="text-xl font-bold">Lista de participantes</h3>
        <p className={'text-sm ' + tema.subtitle} aria-live="polite">
          {registros.length} participantes · {conteos.confirmado} confirmados · {conteos.pendiente} pendientes · {conteos.cancelado} cancelados
        </p>
      </div>
      {visibles.length > 0 && <div className="flex flex-wrap gap-2">
        <BotonAccion type="button" size="sm" variant="outline" onClick={() => cambiarTodas(true)}>Expandir visibles</BotonAccion>
        <BotonAccion type="button" size="sm" variant="outline" onClick={() => cambiarTodas(false)}>Plegar visibles</BotonAccion>
      </div>}
    </div>

    <section aria-label="Conteo de tallas de camisa" className="space-y-2">
      <h4 className="text-sm font-bold">Conteo de tallas de camisa</h4>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {Object.entries(tallas).length
          ? Object.entries(tallas).map(([talla, total]) => <div key={talla} className="rounded-lg border border-slate-400/25 bg-slate-400/5 px-3 py-2">
            <span className={'block text-xs ' + tema.subtitle}>Talla {talla}</span>
            <strong className="text-lg">{total}</strong>
            <span className={'ml-1 text-xs ' + tema.subtitle}>{total === 1 ? 'participante' : 'participantes'}</span>
          </div>)
          : <p className={'text-sm ' + tema.subtitle}>No hay tallas registradas.</p>}
      </div>
    </section>

    <div className="space-y-3">
      <label className="block text-sm font-semibold">
        Buscar participante
        <span className="mt-1 flex gap-2">
          <input type="search" aria-label="Buscar por nombre, matrícula, correo, teléfono o folio" className={inputCls + ' min-w-0 flex-1'} value={busqueda} onChange={(evento) => cambiarBusqueda(evento.target.value)} placeholder="Nombre, matrícula, correo, teléfono o folio" />
          {busqueda && <BotonAccion type="button" variant="outline" size="sm" onClick={() => cambiarBusqueda('')}>Limpiar</BotonAccion>}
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
            const abierta = aperturas[registro.id_registro] ?? !plegadasPorDefecto;
            const pendientes = accionesPendientes(registro);
            return <details
              key={registro.id_registro}
              open={abierta}
              onToggle={(evento) => cambiarApertura(registro.id_registro, evento.currentTarget.open)}
              className="rounded-xl border border-slate-400/25 bg-slate-400/5"
            >
              <summary className="cursor-pointer list-none rounded-xl p-4 transition hover:bg-slate-400/10 focus-visible:outline-2 focus-visible:outline-amber-400 [&::-webkit-details-marker]:hidden">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="min-w-0 flex-1"><EncabezadoParticipante registro={registro} /></div>
                  {pendientes > 0 && <span className="rounded-full bg-amber-400/20 px-2.5 py-1 text-xs font-bold text-amber-800 dark:text-amber-200">
                    {pendientes} {pendientes === 1 ? 'acción pendiente' : 'acciones pendientes'}
                  </span>}
                </div>
              </summary>
              <div className="space-y-4 border-t border-slate-400/20 p-4">
                {registro.misiones_snapshot
                  ? <DatosRegistroMisiones registro={registro} edicion={edicion} licenciaturas={licenciaturas} mostrarAportaciones={false} />
                  : <dl className="grid gap-3 sm:grid-cols-2">{(registro.formulario_snapshot || []).map((campo) => <div key={campo.clave}>
                    <dt className={'text-xs ' + tema.subtitle}>{campo.etiqueta}</dt>
                    <dd className="break-words text-sm">{campo.tipo === 'licenciatura'
                      ? licenciaturas.find((item) => item.id_licenciatura === Number(registro.respuestas?.[campo.clave]))?.nombre || 'Sin especificar'
                      : registro.respuestas?.[campo.clave] ?? 'Sin especificar'}</dd>
                  </div>)}</dl>}

                <ResumenCartaTrineo carta={registro.carta} onRecibir={registro.estado === 'confirmado' && registro.carta?.estado === 'reservada' ? () => onOperar(() => actividadService.recibirRegaloCarta(registro.carta.id_reserva)) : undefined} />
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
                />}
                <ResumenCamisaTrineo pedido={registro.pedido} campo={(edicion.campos_registro || []).find((campo) => campo.clave === 'talla')} mostrarImagen={false} />
                {edicion.plantilla === 'trineo' && !registro.carta && <p className="text-sm text-amber-700 dark:text-amber-300">Registro anterior sin carta vinculada.</p>}
                {registro.historial_cartas?.length > 0 && <details>
                  <summary className="cursor-pointer text-sm font-semibold">Historial de cartas liberadas</summary>
                  <div className="space-y-3 pt-3">{registro.historial_cartas.map((carta) => <ResumenCartaTrineo key={carta.id_reserva} carta={carta} />)}</div>
                </details>}
                {(registro.aportaciones || []).filter((aporte) => !aporte.es_regalo_carta).map((aporte) => <div key={aporte.id_aportacion} className="flex flex-wrap items-center gap-3 text-sm">
                  <span>{aporte.nombre}: {Number(aporte.cantidad)} {aporte.unidad} · {aporte.estado}</span>
                  {aporte.estado === 'comprometida' && registro.estado === 'confirmado' && <BotonAccion type="button" size="sm" variant="outline" onClick={() => onOperar(() => actividadService.recibirAportacion(aporte.id_aportacion))}>Confirmar recepción de aportación</BotonAccion>}
                </div>)}
              </div>
            </details>;
          })}
          {visibles.length < filtrados.length && <div className="flex justify-center">
            <BotonAccion type="button" variant="outline" onClick={() => setCantidadVisible((actual) => actual + TAMANO_PAGINA)}>Mostrar 25 más</BotonAccion>
          </div>}
        </div>}
  </section>;
}

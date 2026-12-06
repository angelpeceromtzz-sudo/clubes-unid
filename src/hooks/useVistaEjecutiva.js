/* eslint-disable react-hooks/set-state-in-effect */
/* Hook compartido para la vista ejecutiva de Administración y Rectoría. */
import { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '../services/api';

export function useVistaEjecutiva() {
  const [stats, setStats] = useState(null);
  const [ocupacionClubes, setOcupacionClubes] = useState([]);
  const [topClubes, setTopClubes] = useState([]);
  const [clubesDetalle, setClubesDetalle] = useState([]);
  const [panelData, setPanelData] = useState(null);
  const [asistencia, setAsistencia] = useState(null);
  const [encuestas, setEncuestas] = useState(null);
  const [listaEncuestas, setListaEncuestas] = useState([]);
  const [preferencias, setPreferencias] = useState(null);
  const [encuestaSeleccionada, setEncuestaSeleccionada] = useState('');
  const [preguntaSeleccionada, setPreguntaSeleccionada] = useState('');
  const [resultadosEncuesta, setResultadosEncuesta] = useState(null);
  const [cargandoResultados, setCargandoResultados] = useState(false);
  const [periodos, setPeriodos] = useState([]);
  const [licenciaturas, setLicenciaturas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [avisoParcial, setAvisoParcial] = useState('');
  const cargaActual = useRef(0);

  const [filtros, setFiltros] = useState({
    id_periodo: '',
    id_club: '',
    carrera: '',
    estado: '',
  });

  const cargar = useCallback(async () => {
    // Un cambio de filtros puede disparar una carga antes de que termine la
    // anterior. Sólo la última puede escribir estado.
    const idCarga = ++cargaActual.current;
    setCargando(true);
    setError('');
    setAvisoParcial('');
    const paramsPanel = new URLSearchParams();
    if (filtros.id_club) paramsPanel.set('id_club', filtros.id_club);

    const paramsOcupacion = new URLSearchParams();
    if (filtros.id_club) paramsOcupacion.set('id_club', filtros.id_club);

    const paramsTop = new URLSearchParams();
    if (filtros.id_club) paramsTop.set('id_club', filtros.id_club);

    const paramsPanelData = new URLSearchParams();
    if (filtros.id_club) paramsPanelData.set('id_club', filtros.id_club);
    if (filtros.id_periodo) paramsPanelData.set('id_periodo', filtros.id_periodo);
    if (filtros.carrera) paramsPanelData.set('carrera', filtros.carrera);
    if (filtros.estado) paramsPanelData.set('estado', filtros.estado);

    const paramsAsistencia = new URLSearchParams();
    if (filtros.id_club) paramsAsistencia.set('id_club', filtros.id_club);
    if (filtros.id_periodo) paramsAsistencia.set('id_periodo', filtros.id_periodo);

    const paramsEncuestas = new URLSearchParams();
    if (filtros.carrera) paramsEncuestas.set('carrera', filtros.carrera);

    const qs = (p) => p.toString() ? `?${p.toString()}` : '';

    try {
      // Los datos básicos son imprescindibles: sin ellos no hay panel.
      const criticas = await Promise.allSettled([
        api.get(`/estadisticas/panel${qs(paramsPanel)}`),
        api.get(`/estadisticas/ocupacion-clubes${qs(paramsOcupacion)}`),
        api.get(`/estadisticas/top-clubes${qs(paramsTop)}`),
        api.get('/estadisticas/clubes-detalle'),
      ]);
      if (idCarga !== cargaActual.current) return;

      const falloCritico = criticas.find((resultado) => resultado.status === 'rejected');
      if (falloCritico) {
        console.error('Error al cargar datos básicos de la vista ejecutiva:', falloCritico.reason);
        setError('Error al cargar la vista ejecutiva');
        return;
      }
      const [datosStats, ocupacion, top, clubes] = criticas.map((resultado) => resultado.value);
      setStats(datosStats);
      setOcupacionClubes(ocupacion);
      setTopClubes(top);
      setClubesDetalle(clubes);

      // El resto alimenta secciones o filtros concretos. Si uno falla (por
      // ejemplo /catalogos/licenciaturas), el panel sigue siendo útil: se avisa
      // de lo que falta en vez de descartar también lo que sí llegó.
      const complementarias = await Promise.allSettled([
        api.get(`/admin/panel-data${qs(paramsPanelData)}`),
        api.get(`/estadisticas/asistencia-ejecutiva${qs(paramsAsistencia)}`),
        api.get(`/estadisticas/encuestas-ejecutivas${qs(paramsEncuestas)}`),
        api.get('/encuestas/admin'),
        api.get('/asistencia/periodos'),
        api.get('/catalogos/licenciaturas'),
        api.get('/me/resumen'),
      ]);
      if (idCarga !== cargaActual.current) return;

      const nombres = ['panel de administración', 'asistencia', 'encuestas ejecutivas', 'lista de encuestas', 'periodos de asistencia', 'catálogo de licenciaturas', 'resumen personal'];
      const fallidas = complementarias.flatMap((resultado, indice) => resultado.status === 'rejected' ? [nombres[indice]] : []);
      if (fallidas.length) {
        console.error('Datos parciales en la vista ejecutiva:', fallidas);
        setAvisoParcial(`No se pudieron cargar: ${fallidas.join(', ')}. El resto del panel está disponible.`);
      }

      const [panel, datosAsistencia, datosEncuestas, datosListaEncuestas, datosPeriodos, datosLicenciaturas, datosPreferencias] = complementarias.map((resultado) => resultado.status === 'fulfilled' ? resultado.value : null);
      setPanelData(panel);
      setAsistencia(datosAsistencia);
      setEncuestas(datosEncuestas);
      setListaEncuestas(Array.isArray(datosListaEncuestas) ? datosListaEncuestas : []);
      setPeriodos(Array.isArray(datosPeriodos) ? datosPeriodos : []);
      setLicenciaturas(Array.isArray(datosLicenciaturas) ? datosLicenciaturas : []);
      setPreferencias(datosPreferencias || null);
    } finally {
      if (idCarga === cargaActual.current) setCargando(false);
    }
  }, [filtros.id_club, filtros.id_periodo, filtros.carrera, filtros.estado]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  function aplicarFiltros(nuevos) {
    setFiltros((prev) => ({ ...prev, ...nuevos }));
  }

  const cargarResultadosEncuesta = useCallback((id) => {
    let cancelado = false;
    setCargandoResultados(true);
    const params = new URLSearchParams();
    if (filtros.carrera) params.set('carrera', filtros.carrera);
    const qs = params.toString() ? `?${params.toString()}` : '';
    api.get(`/encuestas/admin/${id}/resultados${qs}`)
      .then((data) => {
        if (!cancelado) {
          setResultadosEncuesta(data);
          setPreguntaSeleccionada('');
        }
      })
      .catch((err) => {
        console.error('Error al cargar resultados de encuesta:', err);
        if (!cancelado) {
          setResultadosEncuesta(null);
          setPreguntaSeleccionada('');
        }
      })
      .finally(() => {
        if (!cancelado) setCargandoResultados(false);
      });
    return () => { cancelado = true; };
  }, [filtros.carrera]);

  useEffect(() => {
    if (encuestaSeleccionada) {
      const cancelar = cargarResultadosEncuesta(encuestaSeleccionada);
      return cancelar;
    }
    return undefined;
  }, [cargarResultadosEncuesta, encuestaSeleccionada]);

  function seleccionarEncuesta(id) {
    const idStr = String(id);
    setEncuestaSeleccionada(idStr);
    setResultadosEncuesta(null);
    setPreguntaSeleccionada('');
    if (idStr) {
      cargarResultadosEncuesta(idStr);
    }
  }

  function seleccionarPregunta(id) {
    setPreguntaSeleccionada(String(id));
  }

  return {
    stats,
    ocupacionClubes,
    topClubes,
    clubesDetalle,
    panelData,
    asistencia,
    encuestas,
    listaEncuestas,
    encuestaSeleccionada,
    preguntaSeleccionada,
    resultadosEncuesta,
    cargandoResultados,
    seleccionarEncuesta,
    seleccionarPregunta,
    periodos,
    licenciaturas,
    preferencias,
    cargando,
    error,
    avisoParcial,
    filtros,
    aplicarFiltros,
    recargar: cargar,
    actualizadoEn: panelData?.actualizado_en || null,
  };
}
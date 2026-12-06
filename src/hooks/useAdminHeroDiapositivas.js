import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { api } from '../services/api';
import { useConfirmacionPendiente } from './useConfirmacionPendiente';
import { filtrarPorTexto } from '../utils/filtros';
import { reordenarActivos } from '../utils/ordenDiapositivas';
import { MAX_BANNERS } from '../constants/limites';

export function useAdminHeroDiapositivas(setFeedback, setErrorFeedback) {
  const [diapositivas, setDiapositivas] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState({ titulo: '', subtitulo: '', url_imagen: '', url_imagen_movil: '', orden: '1', activa: true });
  const [enviando, setEnviando] = useState(false);
  const [errorModal, setErrorModal] = useState('');
  const [cargando, setCargando] = useState(true);
  const diapositivasRef = useRef(diapositivas);
  const ordenInicialRef = useRef(null);

  useEffect(() => {
    diapositivasRef.current = diapositivas;
  }, [diapositivas]);

  const { pendiente: pendienteConfirmacion, solicitar: solicitarConfirmacion, confirmar: confirmarPendienteBase, cancelar: cancelarPendiente } = useConfirmacionPendiente();

  useEffect(() => {
    api.getDiapositivasHeroAdmin()
      .then(setDiapositivas)
      .catch(() => setDiapositivas([]))
      .finally(() => setCargando(false));
  }, []);

  const diapositivasFiltradas = filtrarPorTexto(diapositivas, busqueda, ['titulo', 'subtitulo']);

  const posicionesDisponibles = useMemo(() => {
    const ocupadas = new Set(
      diapositivas
        .filter((d) => d.activa && (!editando || d.id_diapositiva !== editando.id_diapositiva))
        .map((d) => d.orden)
    );
    const disponibles = [];
    for (let i = 1; i <= MAX_BANNERS; i++) {
      if (!ocupadas.has(i)) disponibles.push(i);
    }
    return disponibles;
  }, [diapositivas, editando]);

  const refetch = useCallback(async () => {
    try {
      const actualizadas = await api.getDiapositivasHeroAdmin();
      setDiapositivas(actualizadas);
    } catch {
      // silently fail
    }
  }, []);

  // Mientras se arrastra sólo cambia la vista; la BD se escribe al soltar.
  const previsualizarOrden = useCallback((activosEnOrden) => {
    if (!ordenInicialRef.current) {
      ordenInicialRef.current = new Map(
        diapositivasRef.current.filter((d) => d.activa).map((d) => [d.id_diapositiva, d.orden]),
      );
    }
    const nuevo = reordenarActivos(diapositivasRef.current, activosEnOrden);
    diapositivasRef.current = nuevo;
    setDiapositivas(nuevo);
  }, []);

  const guardarOrden = useCallback(async () => {
    const inicial = ordenInicialRef.current;
    ordenInicialRef.current = null;
    if (!inicial) return;

    const anterior = diapositivasRef.current;
    const cambiados = anterior
      .filter((d) => d.activa && inicial.get(d.id_diapositiva) !== d.orden)
      .sort((a, b) => a.orden - b.orden);
    if (cambiados.length === 0) return;

    try {
      // Secuencial: evita dejar posiciones duplicadas a medias.
      for (const diapositiva of cambiados) {
        await api.updateDiapositivaHero(diapositiva.id_diapositiva, { orden: diapositiva.orden });
      }
      await refetch();
    } catch (err) {
      diapositivasRef.current = anterior;
      setDiapositivas(anterior);
      setErrorFeedback(err?.message || 'No se pudo guardar el orden');
    }
  }, [refetch, setErrorFeedback]);

  const abrirModalCrear = useCallback(() => {
    const ocupadas = new Set(diapositivas.filter((d) => d.activa).map((d) => d.orden));
    let siguienteOrden = 1;
    for (let i = 1; i <= MAX_BANNERS; i++) {
      if (!ocupadas.has(i)) { siguienteOrden = i; break; }
    }
    setForm({ titulo: '', subtitulo: '', url_imagen: '', url_imagen_movil: '', orden: String(siguienteOrden), activa: true });
    setEditando(null);
    setErrorModal('');
    setShowModal(true);
  }, [diapositivas]);

  const abrirModalEditar = useCallback((d) => {
    setForm({
      titulo: d.titulo,
      subtitulo: d.subtitulo || '',
      url_imagen: d.url_imagen || '',
      url_imagen_movil: d.url_imagen_movil || '',
      orden: String(d.orden ?? 0),
      activa: d.activa,
    });
    setEditando(d);
    setErrorModal('');
    setShowModal(true);
  }, []);

  const cerrarModal = useCallback(() => {
    setShowModal(false);
  }, []);

  const toggleActiva = useCallback(async (diapositiva) => {
    const nuevaActiva = !diapositiva.activa;
    if (nuevaActiva) {
      const activas = diapositivas.filter((d) => d.activa && d.id_diapositiva !== diapositiva.id_diapositiva);
      if (activas.length >= MAX_BANNERS) {
        setErrorFeedback(`Límite de ${MAX_BANNERS} banners activos alcanzado. Desactiva uno para activar otro.`);
        return;
      }
      const ocupadas = new Set(activas.map((d) => d.orden));
      let siguienteOrden = 1;
      for (let i = 1; i <= MAX_BANNERS; i++) {
        if (!ocupadas.has(i)) { siguienteOrden = i; break; }
      }
      try {
        await api.updateDiapositivaHero(diapositiva.id_diapositiva, { activa: true, orden: siguienteOrden });
        await refetch();
      } catch (err) {
        setErrorFeedback(err.message);
      }
    } else {
      try {
        await api.updateDiapositivaHero(diapositiva.id_diapositiva, { activa: false, orden: 0 });
        await refetch();
      } catch (err) {
        setErrorFeedback(err.message);
      }
    }
  }, [diapositivas, refetch, setErrorFeedback]);

  const eliminar = useCallback((diapositiva) => {
    solicitarConfirmacion(diapositiva);
  }, [solicitarConfirmacion]);

  const subirImagen = useCallback(async (file) => {
    try {
      const result = await api.uploadImagen(file);
      setForm((prev) => ({ ...prev, url_imagen: result.url }));
    } catch (err) {
      setErrorModal(err.message);
    }
  }, []);

  const subirImagenMovil = useCallback(async (file) => {
    try {
      const result = await api.uploadImagen(file);
      setForm((prev) => ({ ...prev, url_imagen_movil: result.url }));
    } catch (err) {
      setErrorModal(err.message);
    }
  }, []);

  const quitarImagenMovil = useCallback(() => {
    setForm((prev) => ({ ...prev, url_imagen_movil: '' }));
  }, []);

  const guardar = useCallback(async (e) => {
    e.preventDefault();
    setErrorModal('');
    if (!form.titulo.trim()) {
      setErrorModal('El título es obligatorio');
      return;
    }
    if (!editando && !form.url_imagen.trim()) {
      setErrorModal('La imagen es obligatoria');
      return;
    }
    // Comprobación previa (el backend es la autoridad): evita el viaje
    // inútil cuando el panel quedó desactualizado. El contador y el aviso
    // del panel se basan en el número de banners registrados.
    if (!editando && diapositivas.length >= MAX_BANNERS) {
      setErrorModal(`Límite de ${MAX_BANNERS} banners alcanzado. Elimina uno para agregar otro.`);
      return;
    }
    setEnviando(true);
    try {
      const payload = {
        titulo: form.titulo,
        subtitulo: form.subtitulo || null,
        url_imagen: form.url_imagen || null,
        // '' limpia la imagen móvil en el backend; string la establece.
        url_imagen_movil: form.url_imagen_movil || '',
        activa: form.activa,
      };
      // Al crear se asigna el primer puesto libre; al editar NO se envía
      // `orden`: el arrastre es la fuente de verdad y el backend lo conserva.
      if (!editando) payload.orden = parseInt(form.orden, 10) || 1;
      if (editando) {
        await api.updateDiapositivaHero(editando.id_diapositiva, payload);
        setFeedback('Banner actualizado correctamente');
      } else {
        await api.createDiapositivaHero(payload);
        setFeedback('Banner creado correctamente');
      }
      await refetch();
      setShowModal(false);
    } catch (err) {
      // 409 = error de negocio del backend (máximo alcanzado). El listado se
      // refresca para mostrar el estado real (y el botón queda bloqueado);
      // el modal sigue abierto con el aviso.
      if (err.status === 409) {
        await refetch();
      }
      setErrorModal(err.message);
    } finally {
      setEnviando(false);
    }
  }, [form, editando, refetch, setFeedback, diapositivas]);

  const handleFormChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }, []);

  const confirmarPendiente = useCallback(async () => {
    try {
      await confirmarPendienteBase(async (d) => {
        await api.deleteDiapositivaHero(d.id_diapositiva);
        setFeedback('Banner eliminado correctamente');
        await refetch();
      });
    } catch (err) {
      setErrorFeedback(err.message);
    }
  }, [confirmarPendienteBase, refetch, setFeedback, setErrorFeedback]);

  return {
    diapositivas,
    diapositivasFiltradas,
    cargando,
    busqueda,
    setBusqueda,
    showModal,
    editando,
    form,
    enviando,
    errorModal,
    abrirModalCrear,
    abrirModalEditar,
    cerrarModal,
    toggleActiva,
    eliminar,
    guardar,
    handleFormChange,
    subirImagen,
    subirImagenMovil,
    quitarImagenMovil,
    refetch,
    pendienteConfirmacion,
    confirmarPendiente,
    cancelarPendiente,
    posicionesDisponibles,
    maxBanners: MAX_BANNERS,
    previsualizarOrden,
    guardarOrden,
  };
}
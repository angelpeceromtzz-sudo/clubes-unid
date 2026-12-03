import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { useConfirmacionPendiente } from './useConfirmacionPendiente';
import { useAdminSecret } from '../contexts/AdminSecretContext';
import { filtrarClubes } from '../utils/filtros';
import { PARTICIPACION, CUPOS_CLUB } from '../constants/clubes';

export function useAdminClubes(setFeedback, setErrorFeedback, currentUser) {
  const { solicitarAdminSecret } = useAdminSecret();
  const [clubes, setClubes] = useState([]);
  const [busquedaClubes, setBusquedaClubes] = useState('');
  const [mostrarModalCrear, setMostrarModalCrear] = useState(false);
  const [editandoClub, setEditandoClub] = useState(null);
  const [formularioClub, setFormularioClub] = useState({ nombre_club: '', descripcion: '', categoria: '', cupo_maximo: '20', imagen_portada: '', participacion: '', niveles: [], lugar_actividades: '' });
  const [enviando, setEnviando] = useState(false);
  const [errorModal, setErrorModal] = useState('');
  const [cargandoClubes, setCargandoClubes] = useState(true);

  const { pendiente: pendienteConfirmacion, solicitar: solicitarConfirmacion, confirmar: confirmarPendienteBase, cancelar: cancelarPendienteBase } = useConfirmacionPendiente();

  useEffect(() => {
    api.getClubesAdmin()
      .then(setClubes)
      .catch(() => setClubes([]))
      .finally(() => setCargandoClubes(false));
  }, []);

  const clubesActivos = clubes.filter((c) => c.id_estatus_club === 1).length;
  const clubesActivosLista = clubes.filter((c) => c.id_estatus_club === 1);
  const clubesFiltrados = filtrarClubes(clubes, busquedaClubes)
    .slice()
    .sort((a, b) => (a.id_estatus_club - b.id_estatus_club) || (a.id_club - b.id_club));

  const refetchClubes = useCallback(async () => {
    try {
      const actualizados = await api.getClubesAdmin();
      setClubes(actualizados);
    } catch {
      // silently fail on background refresh
    }
  }, []);

  const manejarCambioEstatus = useCallback(async (clubId, nuevoEstatusId) => {
    if (nuevoEstatusId === 3) {
      solicitarConfirmacion({ tipo: 'baja', clubId, nuevoEstatusId });
      return;
    }

    const club = clubes.find((c) => c.id_club === clubId);
    const listoParaActivar = Boolean(
      club &&
      club.id_responsable_club &&
      club.lugar_actividades &&
      String(club.lugar_actividades).trim() &&
      club.tiene_horarios_validos
    );

    let forzado = false;
    if (nuevoEstatusId === 1 && !listoParaActivar) {
      if (currentUser?.id_rol !== 3) {
        setErrorFeedback('El club no cumple los requisitos para activarse: responsable, lugar de actividades y horarios válidos.');
        return;
      }
      // No se requiere ADMIN_SECRET: el admin puede forzar la activación directamente.
      forzado = true;
    }

    try {
      await api.updateClubEstatus(clubId, nuevoEstatusId);
      const actualizados = await api.getClubesAdmin();
      setClubes(actualizados);
      if (forzado) setFeedback('Club activado por excepción');
    } catch (err) {
      setErrorFeedback(err.message);
    }
  }, [clubes, currentUser, solicitarConfirmacion, setErrorFeedback, setFeedback]);

  const abrirModalCrear = useCallback(() => {
    setFormularioClub({ nombre_club: '', descripcion: '', categoria: '', cupo_maximo: '20', imagen_portada: '', participacion: '', niveles: [], lugar_actividades: '' });
    setEditandoClub(null);
    setErrorModal('');
    setMostrarModalCrear(true);
  }, []);

  const abrirModalEditar = useCallback((club) => {
    setFormularioClub({
      nombre_club: club.propuesta?.nombre ?? club.nombre_club,
      descripcion: club.propuesta?.descripcion ?? club.descripcion ?? '',
      categoria: club.propuesta?.categoria ?? club.categoria,
      cupo_maximo: String(club.propuesta?.cupo_maximo ?? club.cupo_maximo),
      imagen_portada: club.propuesta?.url_imagen ?? club.imagen_portada ?? '',
      participacion: club.propuesta?.participacion ?? club.participacion ?? '',
      niveles: club.propuesta?.niveles ?? (club.niveles || []).map((n) => n.id_nivel),
      lugar_actividades: club.propuesta?.lugar_actividades ?? club.lugar_actividades ?? '',
    });
    setEditandoClub(club);
    setErrorModal('');
    setMostrarModalCrear(true);
  }, []);

  const cerrarModal = useCallback(() => {
    setMostrarModalCrear(false);
  }, []);

  const guardarClub = useCallback(async (e) => {
    e.preventDefault();
    setErrorModal('');
    if (!formularioClub.nombre_club.trim() || !formularioClub.descripcion.trim() || !formularioClub.categoria.trim() || !formularioClub.cupo_maximo) {
      setErrorModal('Todos los campos son obligatorios');
      return;
    }
    if (!CUPOS_CLUB.includes(Number(formularioClub.cupo_maximo))) {
      setErrorModal('Cupo máximo inválido');
      return;
    }
    if (!PARTICIPACION.some((p) => p.valor === formularioClub.participacion)) {
      setErrorModal('La participación es obligatoria');
      return;
    }
    if (formularioClub.niveles.length === 0) {
      setErrorModal('Selecciona al menos un nivel');
      return;
    }
    if (!editandoClub && !formularioClub.imagen_portada.trim()) {
      setErrorModal('La imagen del club es obligatoria');
      return;
    }
    if (editandoClub) {
      setMostrarModalCrear(false);
      solicitarConfirmacion({ tipo: 'editar', club: editandoClub });
      return;
    }
    const password = await solicitarAdminSecret({
      titulo: 'Crear club',
      descripcion: 'Ingresa la contraseña de administrador para confirmar la creación del club.',
      textoConfirmar: 'Crear club',
    });
    if (!password) {
      setEnviando(false);
      return;
    }
    setEnviando(true);
    try {
      await api.createClub({
        nombre_club: formularioClub.nombre_club,
        descripcion: formularioClub.descripcion,
        categoria: formularioClub.categoria,
        cupo_maximo: Number(formularioClub.cupo_maximo),
        imagen_portada: formularioClub.imagen_portada || null,
        participacion: formularioClub.participacion,
        niveles: formularioClub.niveles,
        lugar_actividades: formularioClub.lugar_actividades || null,
        password,
      });
      setFeedback('Club guardado como borrador. Abre Publicación para enviarlo a revisión de Rectoría.');
      const actualizados = await api.getClubesAdmin();
      setClubes(actualizados);
      setMostrarModalCrear(false);
    } catch (err) {
      setErrorModal(err.message);
    } finally {
      setEnviando(false);
    }
  }, [formularioClub, editandoClub, solicitarConfirmacion, setFeedback, solicitarAdminSecret]);

  const manejarCambioFormularioClub = useCallback((e) => {
    const { name, value } = e.target;
    setFormularioClub((prev) => ({ ...prev, [name]: value }));
  }, []);

  const toggleNivel = useCallback((idNivel) => {
    setFormularioClub((prev) => {
      const activo = prev.niveles.includes(idNivel);
      return {
        ...prev,
        niveles: activo ? prev.niveles.filter((n) => n !== idNivel) : [...prev.niveles, idNivel],
      };
    });
  }, []);

  const subirImagen = useCallback(async (file) => {
    try {
      const result = await api.uploadImagen(file);
      setFormularioClub((prev) => ({ ...prev, imagen_portada: result.url }));
    } catch (err) {
      setErrorModal(err.message);
    }
  }, []);

  const confirmarPendiente = useCallback(async () => {
    try {
      await confirmarPendienteBase(async (p) => {
        if (p.tipo === 'baja') {
          await api.updateClubEstatus(p.clubId, p.nuevoEstatusId);
        } else if (p.tipo === 'editar') {
          setEnviando(true);
          try {
            await api.updateClub(p.club.id_club, {
              nombre_club: formularioClub.nombre_club,
              descripcion: formularioClub.descripcion,
              categoria: formularioClub.categoria,
              cupo_maximo: Number(formularioClub.cupo_maximo),
              imagen_portada: formularioClub.imagen_portada || null,
              participacion: formularioClub.participacion,
              niveles: formularioClub.niveles,
              lugar_actividades: formularioClub.lugar_actividades || null,
            });
            setFeedback(p.club.estado_publicacion === 'publicada' ? 'Propuesta guardada. Abre Publicación para enviarla a revisión de Rectoría.' : 'Club guardado. Abre Publicación para consultar su revisión.');
            setMostrarModalCrear(false);
          } finally {
            setEnviando(false);
          }
        }
        const actualizados = await api.getClubesAdmin();
        setClubes(actualizados);
      });
    } catch (err) {
      setErrorFeedback(err.message);
    }
  }, [confirmarPendienteBase, formularioClub, setFeedback, setErrorFeedback]);

  const cancelarPendiente = useCallback(() => {
    if (pendienteConfirmacion?.tipo === 'editar') {
      setMostrarModalCrear(true);
    }
    cancelarPendienteBase();
  }, [pendienteConfirmacion, cancelarPendienteBase]);

  return {
    clubes,
    cargandoClubes,
    busquedaClubes,
    setBusquedaClubes,
    clubesFiltrados,
    clubesActivos,
    clubesActivosList: clubesActivosLista,
    showModalCrear: mostrarModalCrear,
    editandoClub,
    formClub: formularioClub,
    enviando,
    modalError: errorModal,
    handleStatusChange: manejarCambioEstatus,
    abrirModalCrear,
    abrirModalEditar,
    cerrarModal,
    guardarClub,
    handleClubFormChange: manejarCambioFormularioClub,
    toggleNivel,
    subirImagen,
    refetchClubes,
    pendienteConfirmacion,
    confirmarPendiente,
    cancelarPendiente,
  };
}

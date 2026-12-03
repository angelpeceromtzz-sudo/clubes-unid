import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { useConfirmacionPendiente } from './useConfirmacionPendiente';
import { useAdminActionModal } from './useAdminActionModal';
import { useAdminSecret } from '../contexts/AdminSecretContext';
import { filtrarUsuarios } from '../utils/filtros';

export function useAdminUsuarios(refetchClubes, setFeedback, setErrorFeedback) {
  const { solicitarAdminSecret } = useAdminSecret();
  const [usuarios, setUsuarios] = useState([]);
  const [totalUsuarios, setTotalUsuarios] = useState(0);
  const [counts, setCounts] = useState({ alumnos: 0, conClub: 0 });
  const [cargando, setCargando] = useState(true);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [asignando, setAsignando] = useState({});
  const [busqueda, setBusqueda] = useState('');
  const [filtroRol, setFiltroRol] = useState('');

  const [mostrarModalUsuario, setMostrarModalUsuario] = useState(false);
  const [formularioUsuario, setFormularioUsuario] = useState({ nombre_completo: '', correo_institucional: '', contrasena: '', id_rol: 1 });
  const [enviandoUsuario, setEnviandoUsuario] = useState(false);
  const [errorModalUsuario, setErrorModalUsuario] = useState('');
  const [desactivados, setDesactivados] = useState([]);
  const [cargandoDesactivados, setCargandoDesactivados] = useState(true);
  const [reactivando, setReactivando] = useState({});
  const [desactivandoUsuario, setDesactivandoUsuario] = useState(false);
  const [errorDesactivacionUsuario, setErrorDesactivacionUsuario] = useState('');

  const { pendiente: pendienteConfirmacion, solicitar: solicitarConfirmacion, confirmar: confirmarPendienteBase, cancelar: cancelarPendiente } = useConfirmacionPendiente();
  const { modalAdmin, enviandoAdmin, errorAdmin, abrirModalAdmin, manejarAdminAction, cerrarModalAdmin } = useAdminActionModal();

  const LIMITE = 50;

  const cargarPagina = useCallback(async (offsetToLoad, append, q, rol) => {
    const res = await api.getUsuarios({ q, rol, limit: LIMITE, offset: offsetToLoad });
    const items = Array.isArray(res) ? res : (res.items || []);
    const total = Array.isArray(res) ? items.length : (res.total ?? items.length);
    setUsuarios((prev) => (append ? [...prev, ...items] : items));
    setTotalUsuarios(total);
    if (!Array.isArray(res) && res.counts) setCounts(res.counts);
    setHasMore(offsetToLoad + items.length < total);
  }, []);

  useEffect(() => {
    setCargando(true);
    cargarPagina(0, false, busqueda, filtroRol)
      .catch(() => setUsuarios([]))
      .finally(() => setCargando(false));
  }, [busqueda, filtroRol, cargarPagina]);

  useEffect(() => {
    api.getUsuariosDesactivados()
      .then(setDesactivados)
      .catch(() => setDesactivados([]))
      .finally(() => setCargandoDesactivados(false));
  }, []);

  const totalAlumnos = counts.alumnos;
  const totalInscripciones = counts.conClub;
  const usuariosFiltrados = usuarios;

  const refetchUsuarios = useCallback(async () => {
    try {
      await cargarPagina(0, false, busqueda, filtroRol);
    } catch {
      // silently fail on background refresh
    }
  }, [busqueda, filtroRol, cargarPagina]);

  const handleRoleChange = useCallback(async (userId, nuevoRolId) => {
    const password = await solicitarAdminSecret({
      titulo: 'Cambiar rol de usuario',
      descripcion: 'Ingresa la contraseña de administrador para confirmar el cambio de rol.',
      textoConfirmar: 'Cambiar rol',
    });
    if (!password) return;
    try {
      await api.updateUserRol(userId, nuevoRolId, password);
      const actualizados = await api.getUsuarios();
      setUsuarios(actualizados);
      setFeedback('Rol actualizado correctamente');
    } catch (err) {
      setErrorFeedback(err.message);
    }
  }, [setFeedback, setErrorFeedback, solicitarAdminSecret]);

  const handleRemoveFromClub = useCallback((userId) => {
    solicitarConfirmacion({ tipo: 'bajaAlumno', userId });
  }, [solicitarConfirmacion]);

  const handleAsignarClub = useCallback(async (userId, clubId) => {
    setAsignando((prev) => ({ ...prev, [userId]: true }));
    try {
      const resultado = await api.asignarClubAPresidente(userId, clubId || null);
      const [usuariosActualizados] = await Promise.all([
        api.getUsuarios(),
        refetchClubes(),
      ]);
      setUsuarios(usuariosActualizados);
      if (resultado.nombre_club) {
        setFeedback(`Presidente asignado a "${resultado.nombre_club}" correctamente`);
      } else {
        setFeedback('Presidente desasignado del club correctamente');
      }
    } catch (err) {
      setErrorFeedback(err.message);
    } finally {
      setAsignando((prev) => ({ ...prev, [userId]: false }));
    }
  }, [refetchClubes, setFeedback, setErrorFeedback]);

  const handleAsignarAlumnoClub = useCallback(async (id_usuario, id_club) => {
    setAsignando((prev) => ({ ...prev, [id_usuario]: true }));
    try {
      const result = await api.asignarAlumnoClub(id_usuario, id_club);
      const [usuariosActualizados] = await Promise.all([
        api.getUsuarios(),
        refetchClubes(),
      ]);
      setUsuarios(usuariosActualizados);
      setFeedback(result.message || 'Alumno asignado correctamente');
    } catch (err) {
      setErrorFeedback(err.message);
    } finally {
      setAsignando((prev) => ({ ...prev, [id_usuario]: false }));
    }
  }, [refetchClubes, setFeedback, setErrorFeedback]);

  const handleDesactivarUsuario = useCallback((userId, nombre) => {
    setErrorDesactivacionUsuario('');
    solicitarConfirmacion({ tipo: 'desactivar', userId, nombre });
  }, [solicitarConfirmacion]);

  const handleReactivarUsuario = useCallback(async (userId) => {
    setReactivando((prev) => ({ ...prev, [userId]: true }));
    try {
      await api.reactivarUsuario(userId);
      const [actualizados, desactivadosActualizados] = await Promise.all([
        api.getUsuarios(),
        api.getUsuariosDesactivados(),
      ]);
      setUsuarios(actualizados);
      setDesactivados(desactivadosActualizados);
      setFeedback('Usuario reactivado correctamente');
    } catch (err) {
      setErrorFeedback(err.message);
    } finally {
      setReactivando((prev) => ({ ...prev, [userId]: false }));
    }
  }, [setFeedback, setErrorFeedback]);

  const abrirModalCrearUsuario = useCallback(() => {
    setFormularioUsuario({ nombre_completo: '', correo_institucional: '', contrasena: '', id_rol: 1 });
    setErrorModalUsuario('');
    setMostrarModalUsuario(true);
  }, []);

  const cerrarModalUsuario = useCallback(() => {
    setMostrarModalUsuario(false);
  }, []);

  const handleUsuarioFormChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormularioUsuario((prev) => ({ ...prev, [name]: value }));
  }, []);

  const guardarUsuario = useCallback(async (e) => {
    e.preventDefault();
    setErrorModalUsuario('');
    const { nombre_completo, correo_institucional, contrasena, id_rol } = formularioUsuario;
    if (!nombre_completo.trim() || !correo_institucional.trim() || !contrasena.trim()) {
      setErrorModalUsuario('Todos los campos son obligatorios');
      return;
    }
    setEnviandoUsuario(true);
    try {
      const password = await solicitarAdminSecret({
        titulo: 'Crear usuario',
        descripcion: 'Ingresa la contraseña de administrador para confirmar la creación del usuario.',
        textoConfirmar: 'Crear usuario',
      });
      if (!password) {
        setEnviandoUsuario(false);
        return;
      }
      await api.createUser({ nombre_completo, correo_institucional, contrasena, id_rol: Number(id_rol), password });
      const actualizados = await api.getUsuarios();
      setUsuarios(actualizados);
      setFeedback('Usuario creado correctamente');
      setMostrarModalUsuario(false);
    } catch (err) {
      setErrorModalUsuario(err.message);
    } finally {
      setEnviandoUsuario(false);
    }
  }, [formularioUsuario, setFeedback, solicitarAdminSecret]);

  const confirmarPendiente = useCallback(async (password) => {
    const pendiente = pendienteConfirmacion;
    if (pendiente?.tipo === 'desactivar') {
      setDesactivandoUsuario(true);
      setErrorDesactivacionUsuario('');
      try {
        await api.desactivarUsuario(pendiente.userId, password);
      } catch (err) {
        setErrorDesactivacionUsuario(err.message || 'No se pudo desactivar el usuario.');
        setDesactivandoUsuario(false);
        return;
      }
      setDesactivandoUsuario(false);
      cancelarPendiente();
      try {
        const [actualizados, desactivadosActualizados] = await Promise.all([
          api.getUsuarios(),
          api.getUsuariosDesactivados(),
        ]);
        setUsuarios(actualizados);
        setDesactivados(desactivadosActualizados);
      } catch (err) {
        setErrorFeedback(err.message || 'El usuario se desactivó, pero no se pudo actualizar la lista.');
      }
      setFeedback(`Usuario "${pendiente.nombre}" desactivado correctamente`);
      return;
    }

    try {
      await confirmarPendienteBase(async (p) => {
        if (p.tipo === 'bajaAlumno') {
          await api.removeFromClub(p.userId);
        }
        const actualizados = await api.getUsuarios();
        setUsuarios(actualizados);
      });
    } catch (err) {
      setErrorFeedback(err.message);
    }
  }, [pendienteConfirmacion, cancelarPendiente, confirmarPendienteBase, setFeedback, setErrorFeedback]);

  const handleManejarAdminAction = useCallback(async (password) => {
    await manejarAdminAction(password, async (targetUser, accion) => {
      const actualizados = await api.getUsuarios();
      setUsuarios(actualizados);
      setFeedback(
        accion === 'promote'
          ? `"${targetUser.nombre_completo}" ahora es administrador`
          : `"${targetUser.nombre_completo}" ya no es administrador`
      );
    });
  }, [manejarAdminAction, setFeedback]);

  const cargarMas = useCallback(async () => {
    if (cargandoMas || !hasMore) return;
    setCargandoMas(true);
    try {
      await cargarPagina(usuarios.length, true, busqueda, filtroRol);
    } finally {
      setCargandoMas(false);
    }
  }, [cargandoMas, hasMore, usuarios.length, busqueda, filtroRol, cargarPagina]);

  return {
    usuarios,
    usuariosFiltrados,
    cargando,
    cargandoMas,
    hasMore,
    cargarMas,
    totalUsuarios,
    loading: cargando,
    asignando,
    busqueda,
    setBusqueda,
    filtroRol,
    setFiltroRol,
    usuariosFiltrados,
    totalAlumnos,
    totalInscripciones,
    refetchUsuarios,
    handleRoleChange,
    handleRemoveFromClub,
    handleAsignarClub,
    handleAsignarAlumnoClub,
    handleDesactivarUsuario,
    handleReactivarUsuario,
    desactivados,
    cargandoDesactivados,
    reactivando,
    desactivandoUsuario,
    errorDesactivacionUsuario,
    showModalUsuario: mostrarModalUsuario,
    formUsuario: formularioUsuario,
    enviandoUsuario,
    errorModalUsuario,
    abrirModalCrearUsuario,
    cerrarModalUsuario,
    handleUsuarioFormChange,
    guardarUsuario,
    modalAdmin,
    enviandoAdmin,
    errorAdmin,
    abrirModalAdmin,
    manejarAdminAction: handleManejarAdminAction,
    cerrarModalAdmin,
    pendienteConfirmacion,
    confirmarPendiente,
    cancelarPendiente,
  };
}

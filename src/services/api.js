import { request } from './api-core';
import { autenticacionService } from './autenticacion.service';
import { clubService } from './club.service';
import { usuarioService } from './usuario.service';
import { inscripcionService } from './inscripcion.service';
import { notificacionService } from './notificacion.service';
import { avisoService } from './aviso.service';
import { chatClubService } from './chatClub.service';
import { miembroService } from './miembro.service';
import { historialService } from './historial.service';
import { convocatoriaService } from './convocatoria.service';
import { ofertaService } from './oferta.service';
import { horarioService } from './horario.service';
import { diapositivaService } from './diapositiva.service';
import { noticiaService } from './noticia.service';
import { calendarioService } from './calendario.service';
import { uploadService } from './upload.service';
import { panelService } from './panel.service';
import { encuestaService, catalogoService } from './encuesta.service';
import { asistenciaService } from './asistencia.service';
import { preferenciasService } from './preferencias.service';

export { API_BASE, getToken, setSession, clearSession, getSession, request, actualizarUsuarioSesion } from './api-core';
export { guardarCuentaConfiable, limpiarCuentaConfiable, obtenerCuentaConfiable, renovarSesionConfiable, revocarCuentaConfiableEnServidor } from './api-core';

export { autenticacionService } from './autenticacion.service';
export { clubService } from './club.service';
export { usuarioService } from './usuario.service';
export { inscripcionService } from './inscripcion.service';
export { notificacionService } from './notificacion.service';
export { avisoService } from './aviso.service';
export { chatClubService } from './chatClub.service';
export { miembroService } from './miembro.service';
export { historialService } from './historial.service';
export { convocatoriaService } from './convocatoria.service';
export { ofertaService } from './oferta.service';
export { horarioService } from './horario.service';
export { diapositivaService } from './diapositiva.service';
export { noticiaService } from './noticia.service';
export { calendarioService } from './calendario.service';
export { uploadService } from './upload.service';
export { panelService } from './panel.service';
export { encuestaService, catalogoService } from './encuesta.service';
export { asistenciaService } from './asistencia.service';
export { preferenciasService } from './preferencias.service';

export const api = {
  ...calendarioService,
  get: (endpoint) => request(endpoint),

  login: autenticacionService.login,
  loginMicrosoft: autenticacionService.loginMicrosoft,
  solicitarOtp: autenticacionService.solicitarOtp,
  verificarOtp: autenticacionService.verificarOtp,
  getMe: autenticacionService.getMe,
  actualizarMiPerfil: autenticacionService.actualizarMiPerfil,

  getClubes: clubService.getClubes,
  getClubesAdmin: clubService.getClubesAdmin,
  getClub: clubService.getClub,
  createClub: clubService.createClub,
  updateClub: clubService.updateClub,
  updateClubEstatus: clubService.updateClubEstatus,
  updateVicepresidente: clubService.updateVicepresidente,
  asignarClubAPresidente: clubService.asignarClubAPresidente,
  getActividadClubes: clubService.getActividadClubes,
  getActividadFiltros: clubService.getActividadFiltros,
  getActividad: clubService.getActividad,

  getUsuarios: usuarioService.getUsuarios,
  createUser: usuarioService.createUser,
  desactivarUsuario: usuarioService.desactivarUsuario,
  updateUserRol: usuarioService.updateUserRol,
  adminAction: usuarioService.adminAction,
  asignarAlumnoClub: usuarioService.asignarAlumnoClub,
  getUsuariosDesactivados: usuarioService.getUsuariosDesactivados,
  reactivarUsuario: usuarioService.reactivarUsuario,

  getInscripcionActiva: inscripcionService.getInscripcionActiva,
  createInscripcion: inscripcionService.createInscripcion,
  removeFromClub: inscripcionService.removeFromClub,
  bajarMiembro: inscripcionService.bajarMiembro,
  getMisFormularios: inscripcionService.getMisFormularios,
  createFormulario: inscripcionService.createFormulario,
  getSolicitudesPendientes: inscripcionService.getSolicitudesPendientes,
  getAllSolicitudes: inscripcionService.getAllSolicitudes,
  actualizarEstatusSolicitud: inscripcionService.actualizarEstatusSolicitud,
  getMisPostulaciones: inscripcionService.getMisPostulaciones,

  getNotificaciones: notificacionService.getNotificaciones,
  createNotificacion: notificacionService.createNotificacion,
  getMisAnuncios: notificacionService.getMisAnuncios,
  updateNotificacion: notificacionService.updateNotificacion,
  marcarNotificacionLeida: notificacionService.marcarNotificacionLeida,
  marcarTodasNotificacionesLeidas: notificacionService.marcarTodasNotificacionesLeidas,
  eliminarNotificacion: notificacionService.eliminarNotificacion,

  getAvisos: avisoService.getAvisos,
  getMisReaccionesAvisos: avisoService.getMisReaccionesAvisos,
  guardarReaccionAviso: avisoService.guardarReaccionAviso,
  createAviso: avisoService.createAviso,
  deleteAviso: avisoService.deleteAviso,

  getEventosClub: (idClub) => request(`/eventos-club/${idClub}`),
  getEventosClubGestion: (idClub) => request(`/eventos-club/gestionar/${idClub}`),
  createEventoClub: (idClub, data) => request(`/eventos-club/${idClub}`, { method: 'POST', body: JSON.stringify(data) }),
  updateEventoClub: (idClub, idEvento, data) => request(`/eventos-club/${idClub}/${idEvento}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteEventoClub: (idClub, idEvento) => request(`/eventos-club/${idClub}/${idEvento}`, { method: 'DELETE' }),

  obtenerChatClub: chatClubService.obtenerChatClub,
  actualizarPresenciaChat: chatClubService.actualizarPresenciaChat,
  marcarChatClubLeido: chatClubService.marcarChatClubLeido,
  enviarMensajeChat: chatClubService.enviarMensajeChat,
  enviarStickerChat: chatClubService.enviarStickerChat,
  editarMensajeChat: chatClubService.editarMensajeChat,
  eliminarMensajeChat: chatClubService.eliminarMensajeChat,
  alternarReaccionChat: chatClubService.alternarReaccionChat,
  fijarMensajeChat: chatClubService.fijarMensajeChat,
  silenciarMiembroChat: chatClubService.silenciarMiembroChat,

  getMiembros: miembroService.getMiembros,
  getHistorialMembresia: miembroService.getHistorialMembresia,

  getHistorial: historialService.getHistorial,

  getConvocatorias: convocatoriaService.getConvocatorias,
  getVistaPrevia: convocatoriaService.getVistaPrevia,
  createConvocatoria: convocatoriaService.createConvocatoria,
  generarConvocatorias: convocatoriaService.generarConvocatorias,
  actualizarConvocatoria: convocatoriaService.actualizarConvocatoria,
  enviarConvocatoria: convocatoriaService.enviarConvocatoria,
  deleteConvocatoria: convocatoriaService.deleteConvocatoria,
  getConvocatoriaClub: convocatoriaService.getConvocatoriaClub,
  actualizarConfiguracionConvocatoria: convocatoriaService.actualizarConfiguracionConvocatoria,
  cerrarConvocatoria: convocatoriaService.cerrarConvocatoria,
  getHistorialOfertas: convocatoriaService.getHistorialOfertas,
  descargarAsistencia: convocatoriaService.descargarAsistencia,

  asignarBloque: ofertaService.asignarBloque,
  seleccionarOfertas: ofertaService.seleccionarOfertas,
  enviarOfertas: ofertaService.enviarOfertas,
  responderOferta: ofertaService.responderOferta,

  getHorarios: horarioService.getHorarios,
  createHorario: horarioService.createHorario,
  updateHorario: horarioService.updateHorario,
  deleteHorario: horarioService.deleteHorario,

  getDiapositivasHero: diapositivaService.getDiapositivasHero,
  getDiapositivasHeroAdmin: diapositivaService.getDiapositivasHeroAdmin,
  createDiapositivaHero: diapositivaService.createDiapositivaHero,
  updateDiapositivaHero: diapositivaService.updateDiapositivaHero,
  deleteDiapositivaHero: diapositivaService.deleteDiapositivaHero,

  getNoticias: noticiaService.getNoticias,
  getEventos: noticiaService.getEventos,
  getMural: noticiaService.getMural,
  getMisInteresesEventos: noticiaService.getMisInteresesEventos,
  marcarInteresEvento: noticiaService.marcarInteresEvento,
  getNoticiasAdmin: noticiaService.getNoticiasAdmin,
  createNoticia: noticiaService.createNoticia,
  updateNoticia: noticiaService.updateNoticia,
  deleteNoticia: noticiaService.deleteNoticia,
  enviarRevisionNoticia: noticiaService.enviarRevisionNoticia,
  aprobarNoticia: noticiaService.aprobarNoticia,
  rechazarNoticia: noticiaService.rechazarNoticia,
  ocultarNoticia: noticiaService.ocultarNoticia,

  uploadImagen: uploadService.uploadImagen,

  getPanelData: panelService.getPanelData,

  obtenerEncuestaPublica: encuestaService.obtenerPublica,
  obtenerResumenPublico: encuestaService.obtenerResumenPublico,
  enviarRespuestasEncuesta: encuestaService.enviarRespuestas,

  getEncuestas: encuestaService.listar,
  getEncuesta: encuestaService.obtener,
  createEncuesta: encuestaService.crear,
  updateEncuesta: encuestaService.actualizar,
  deleteEncuesta: encuestaService.eliminar,

  createPreguntaEncuesta: encuestaService.crearPregunta,
  updatePreguntaEncuesta: encuestaService.actualizarPregunta,
  deletePreguntaEncuesta: encuestaService.eliminarPregunta,
  updateOpcionesPregunta: encuestaService.actualizarOpciones,

  getLicenciaturas: catalogoService.getLicenciaturas,

  getCatalogoIntereses: preferenciasService.getCatalogoIntereses,
  getPreferenciasOnboarding: preferenciasService.getPreferencias,
  guardarPreferenciasOnboarding: preferenciasService.guardarPreferencias,
  omitirOnboarding: preferenciasService.omitirOnboarding,
  getClubesConvocatorias: preferenciasService.getClubesConvocatorias,
  suscribirClubConvocatorias: preferenciasService.suscribirClubConvocatorias,
  quitarClubConvocatorias: preferenciasService.quitarClubConvocatorias,

  getAsistenciaPeriodoActivo: asistenciaService.getPeriodoActivo,
  getAsistenciaSesionesHoy: asistenciaService.getSesionesHoy,
  getAsistenciaSesion: asistenciaService.getSesion,
  iniciarAsistencia: asistenciaService.iniciar,
  guardarRegistrosAsistencia: asistenciaService.guardarRegistros,
  finalizarAsistencia: asistenciaService.finalizar,
  cancelarSesionAsistencia: asistenciaService.cancelarSesion,
  getAsistenciaHistorial: asistenciaService.getHistorial,
  getAsistenciaEstadisticasClub: asistenciaService.getEstadisticasClub,
  getAsistenciaEstadisticasIntegrante: asistenciaService.getEstadisticasIntegrante,
  getAsistenciaPeriodos: asistenciaService.getPeriodos,
  getAsistenciaHistorialPorClub: asistenciaService.getHistorialPorClub,
  getAsistenciaSesionPorClub: asistenciaService.getSesionPorClub,
  getAsistenciaEstadisticasClubPor: asistenciaService.getEstadisticasClubPor,
  getAsistenciaEstadisticasIntegrantePor: asistenciaService.getEstadisticasIntegrantePor,
};

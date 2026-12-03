import { AsistenteFlotante } from '../components/AsistenteFlotante';
/* Panel de administración: gestiona usuarios, clubes, anuncios e historial mediante NavegacionPanel. */
import { useEffect } from 'react';
import { useAutenticacion } from '../contexts/AuthContext';
import { usePanelNav } from '../contexts/PanelNavContext';
import { RutaProtegida } from '../components/layout/RutaProtegida';
import { usePanelAdmin } from '../hooks/usePanelAdmin';
import { useVistaEjecutiva } from '../hooks/useVistaEjecutiva';
import { VistaEjecutiva } from '../components/ejecutivo/VistaEjecutiva';
import { NavegacionPanel } from '../components/layout/paneles-navegacion/NavegacionPanel';
import { ELEMENTOS_NAV_ADMIN } from '../constants/navegacion';
import { AlertaRetroalimentacion } from '../components/admin/AlertaRetroalimentacion';
import { SeccionUsuarios } from '../components/admin/secciones/SeccionUsuarios';
import { SeccionClubesAdmin } from '../components/admin/secciones/SeccionClubesAdmin';
import { SeccionAnuncios } from '../components/admin/secciones/SeccionAnuncios';
import { SeccionCalendarioAdmin } from '../components/admin/secciones/SeccionCalendarioAdmin';
import { SeccionMuralAdmin } from '../components/admin/secciones/SeccionMuralAdmin';
import { SeccionConvocatoriasAdmin } from '../components/admin/secciones/SeccionConvocatoriasAdmin';
import { SeccionHorariosAdmin } from '../components/admin/secciones/SeccionHorariosAdmin';
import { ModalFormularioClub } from '../components/admin/modales/ModalFormularioClub';
import { ModalFormularioUsuario } from '../components/admin/modales/ModalFormularioUsuario';
import { TablaHistorial } from '../components/admin/tablas/TablaHistorial';
import { SeccionExpediente } from '../components/expediente/SeccionExpediente';
import { TablaActividad } from '../components/admin/tabla-actividad/TablaActividad';
import { ModalContrasenaAdmin } from '../components/admin/modales/ModalContrasenaAdmin';
import { SeccionDiapositivas } from '../components/admin/seccion-diapositivas/SeccionDiapositivas';
import { SeccionEncuestas } from '../components/admin/seccion-encuestas/SeccionEncuestas';
import { SeccionNoticias } from '../components/admin/seccion-noticias/SeccionNoticias';
import { SeccionReportesAdmin } from '../components/admin/secciones/SeccionReportesAdmin';
import { SeccionInsignias } from '../components/admin/secciones/SeccionInsignias';
import { Spinner } from '../components/ui/Spinner';
import { ModalConfirmacion } from '../components/ui/ModalConfirmacion';
import { EncabezadoPagina } from '../components/ui/EncabezadoPagina';
import { formatearNombre } from '../utils/formato';
import { SeccionGestionClubs } from '../components/actividades/SeccionGestionClubs';
import { GestionActividades } from './GestionActividades';
import { useActividadesAsignadas } from '../hooks/useActividadesAsignadas';
import { TarjetasMiActividad } from '../components/actividades/TarjetasMiActividad';

export function PanelAdmin() {
  const { usuario } = useAutenticacion();
  const esCoordinacion = usuario?.id_rol === 7;
  const asignacion=useActividadesAsignadas();
  const d = usePanelAdmin(usuario);
  const ejecutivo = useVistaEjecutiva();
  const { setPanelNav } = usePanelNav();
  useEffect(() => {
    setPanelNav({ itemsNav: ELEMENTOS_NAV_ADMIN, onNavChange: d.setVistaActiva });
    return () => setPanelNav({ itemsNav: [], onNavChange: null });
  }, [setPanelNav, d.setVistaActiva]);

  if (d.loading) {
    return (
      <RutaProtegida requiereAdmin>
        <Spinner className="py-32" />
      </RutaProtegida>
    );
  }

  return (
    <RutaProtegida requiereAdmin>
      <AsistenteFlotante />
      <NavegacionPanel
        elementosNav={ELEMENTOS_NAV_ADMIN}
        vistaActiva={d.vistaActiva}
        onVistaChange={d.setVistaActiva}
      >
        <div className="mb-6 md:mb-8">
            <EncabezadoPagina
              titulo={esCoordinacion ? 'Panel de Coordinación' : 'Panel de Administración'}
              subtitulo={`Bienvenido, ${formatearNombre(d.user.nombre_completo)}`}
            />
          </div>

          <AlertaRetroalimentacion feedback={d.feedback} errorFeedback={d.errorFeedback} />
          {d.vistaActiva === 'clubes' && <SeccionGestionClubs onVolver={d.refetchClubes}>
            {(props) => <SeccionClubesAdmin d={d} onPublicacion={props.onPublicacion} />}
          </SeccionGestionClubs>}
          {d.vistaActiva === 'gestion-actividades' && <GestionActividades integrada tipoFijo="actividad" />}



          {d.vistaActiva === 'resumen' && <>
            <TarjetasMiActividad asignacion={asignacion}/>
            <VistaEjecutiva d={ejecutivo} />
          </>}

          {d.vistaActiva === 'usuarios' && <SeccionUsuarios d={d} />}


          {d.vistaActiva === 'anuncios' && (
            <SeccionAnuncios clubes={d.clubes} onSuccess={() => {
              d.setFeedback('Anuncio publicado correctamente');
            }} />
          )}

          {d.vistaActiva === 'encuestas' && <SeccionEncuestas d={d} />}
          {d.vistaActiva === 'calendario' && <SeccionCalendarioAdmin />}
          {d.vistaActiva === 'mural' && <SeccionMuralAdmin />}
          {d.vistaActiva === 'convocatorias' && <SeccionConvocatoriasAdmin />}
          {d.vistaActiva === 'horarios' && <SeccionHorariosAdmin />}

          {d.vistaActiva === 'noticias' && (
            <SeccionNoticias gestion={d.noticias} />
          )}

          {d.vistaActiva === 'reportes' && <SeccionReportesAdmin />}
          {d.vistaActiva === 'insignias' && <SeccionInsignias />}

          {d.vistaActiva === 'expediente' && <SeccionExpediente />}
          {d.vistaActiva === 'historial' && (
            <TablaHistorial
              historial={d.historial}
              historialLoading={d.historialLoading}
              onRefresh={d.cargarHistorial}
              filtros={d.historialFiltros}
              onFiltrosChange={d.setHistorialFiltros}
            />
          )}

          {d.vistaActiva === 'actividad' && (
            <TablaActividad />
          )}

          {d.vistaActiva === 'diapositivas' && (
            <SeccionDiapositivas
              diapositivas={d.hero.diapositivas}
              diapositivasFiltradas={d.hero.diapositivasFiltradas}
              busqueda={d.hero.busqueda}
              setBusqueda={d.hero.setBusqueda}
              showModal={d.hero.showModal}
              editando={d.hero.editando}
              form={d.hero.form}
              enviando={d.hero.enviando}
              errorModal={d.hero.errorModal}
              abrirModalCrear={d.hero.abrirModalCrear}
              abrirModalEditar={d.hero.abrirModalEditar}
              cerrarModal={d.hero.cerrarModal}
              toggleActiva={d.hero.toggleActiva}
              eliminar={d.hero.eliminar}
              guardar={d.hero.guardar}
              handleFormChange={d.hero.handleFormChange}
              subirImagen={d.hero.subirImagen}
              subirImagenMovil={d.hero.subirImagenMovil}
              quitarImagenMovil={d.hero.quitarImagenMovil}
              posicionesDisponibles={d.hero.posicionesDisponibles}
              maxBanners={d.hero.maxBanners}
              onReordenar={d.hero.previsualizarOrden}
              onGuardarOrden={d.hero.guardarOrden}
            />
          )}

          <ModalFormularioClub
            show={d.showModalCrear}
            editandoClub={d.editandoClub}
            formClub={d.formClub}
            enviando={d.enviando}
            modalError={d.modalError}
            onClose={d.cerrarModal}
            onSave={d.guardarClub}
            onFormChange={d.handleClubFormChange}
            onUploadImage={d.subirImagen}
            onToggleNivel={d.handleToggleNivel}
          />

          <ModalFormularioUsuario
            show={d.showModalUsuario}
            formUsuario={d.formUsuario}
            enviando={d.enviandoUsuario}
            modalError={d.errorModalUsuario}
            onClose={d.cerrarModalUsuario}
            onSave={d.guardarUsuario}
            onFormChange={d.handleUsuarioFormChange}
          />

          <ModalContrasenaAdmin
            show={d.modalAdmin.show}
            titulo={d.modalAdmin.accion === 'promote' ? 'Promover a Admin' : 'Degradar Admin'}
            descripcion={
              d.modalAdmin.accion === 'promote'
                ? `¿Promover a "${d.modalAdmin.targetUser?.nombre_completo || ''}" como administrador? Ingresa la contraseña para confirmar.`
                : `¿Degradar a "${d.modalAdmin.targetUser?.nombre_completo || ''}" a alumno? Ingresa la contraseña para confirmar.`
            }
            textoConfirmar={d.modalAdmin.accion === 'promote' ? 'Promover' : 'Degradar'}
            variante={d.modalAdmin.accion === 'promote' ? 'primary' : 'danger'}
            enviando={d.enviandoAdmin}
            error={d.errorAdmin}
            onConfirm={(password) => d.manejarAdminAction(password)}
            onClose={d.cerrarModalAdmin}
          />

          <ModalConfirmacion
            show={!!d.pendienteConfirmacionClub && d.pendienteConfirmacionClub.tipo === 'baja'}
            titulo="Dar de baja club"
            mensaje="¿Estás seguro de dar de baja este club? Los miembros serán notificados."
            textoConfirmar="Dar de Baja"
            varianteDanger
            onConfirmar={d.confirmarPendienteClub}
            onCancelar={d.cancelarPendienteClub}
          />

          <ModalConfirmacion
            show={!!d.pendienteConfirmacionClub && d.pendienteConfirmacionClub?.tipo === 'editar'}
            titulo="Guardar cambios"
            mensaje={`¿Guardar los cambios en "${d.pendienteConfirmacionClub?.club?.nombre_club || ''}"?`}
            textoConfirmar="Guardar"
            onConfirmar={d.confirmarPendienteClub}
            onCancelar={d.cancelarPendienteClub}
          />

          <ModalConfirmacion
            show={!!d.pendienteConfirmacionUsuario && d.pendienteConfirmacionUsuario?.tipo === 'bajaAlumno'}
            titulo="Dar de baja del club"
            mensaje="¿Estás seguro de dar de baja a este alumno de su club?"
            textoConfirmar="Dar de Baja"
            varianteDanger
            onConfirmar={d.confirmarPendienteUsuario}
            onCancelar={d.cancelarPendienteUsuario}
          />

          <ModalContrasenaAdmin
            key={`desactivar-${d.pendienteConfirmacionUsuario?.userId || ''}`}
            show={!!d.pendienteConfirmacionUsuario && d.pendienteConfirmacionUsuario?.tipo === 'desactivar'}
            titulo="Desactivar usuario"
            descripcion={`Se desactivará la cuenta de "${d.pendienteConfirmacionUsuario?.nombre || ''}". Sus datos e historial se conservarán y podrás reactivarla después. Ingresa la contraseña para confirmar.`}
            textoConfirmar="Desactivar usuario"
            variante="danger"
            enviando={d.desactivandoUsuario}
            error={d.errorDesactivacionUsuario}
            onConfirm={(password) => d.confirmarPendienteUsuario(password)}
            onClose={d.cancelarPendienteUsuario}
          />

          <ModalConfirmacion
            show={!!d.pendienteConfirmacionBanner}
            titulo="Eliminar banner"
            mensaje={`¿Eliminar el banner "${d.pendienteConfirmacionBanner?.titulo || ''}"?`}
            textoConfirmar="Eliminar"
            varianteDanger
            onConfirmar={d.confirmarPendienteBanner}
            onCancelar={d.cancelarPendienteBanner}
          />
          <ModalConfirmacion
            show={!!d.pendienteConfirmacionNoticia}
            titulo="Eliminar publicación"
            mensaje={`¿Eliminar la publicación "${d.pendienteConfirmacionNoticia?.titulo || ''}"? Esta acción no se puede deshacer.`}
            textoConfirmar="Eliminar"
            varianteDanger
            onConfirmar={d.confirmarPendienteNoticia}
            onCancelar={d.cancelarPendienteNoticia}
          />
      </NavegacionPanel>
    </RutaProtegida>
  );
}

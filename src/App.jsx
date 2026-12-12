/* Punto de entrada principal. Renderiza la barra de navegación, las rutas (inicio, panel por rol) y el modal de inicio de sesión. */
import { useState, useEffect, useCallback } from 'react';
import { Routes, Route, useNavigate, useLocation, useParams, Navigate, matchPath } from 'react-router-dom';
import { useAutenticacion } from './contexts/AuthContext';
import { usePanelNav } from './contexts/PanelNavContext';
import { useNoticias } from './contexts/NoticiasContext';
import { useTheme } from './contexts/ThemeContext';
import { BarraNavegacion } from './components/layout/barra-navegacion/BarraNavegacion';
import { PiePagina } from './components/layout/PiePagina';
import { ModalInicioSesion } from './components/modals/ModalInicioSesion';
import { ModalNoticias } from './components/noticias/ModalNoticias';
import { ModalActualizaciones } from './components/noticias/ModalActualizaciones';
import { ModalCerrarSesion } from './components/ui/ModalCerrarSesion';
import { NavegacionInferiorMovil } from './components/layout/paneles-navegacion/NavegacionInferiorMovil';
import { RutaProtegida } from './components/layout/RutaProtegida';
import { PanelAlumno } from './pages/PanelAlumno';
import { PanelResponsableClub } from './pages/PanelResponsableClub';
import { PanelAdmin } from './pages/PanelAdmin';
import { PanelRectoria } from './pages/PanelRectoria';
import { PanelMural } from './pages/PanelMural';
import { PaginaInicio } from './pages/PaginaInicio';
import { PaginaCalendario } from './pages/PaginaCalendario';
import PaginaConoceClubs from './pages/PaginaConoceClubs';
import PaginaAcercaProyecto from './pages/PaginaAcercaProyecto';
import PaginaLandingGeneral from './pages/PaginaLandingGeneral';
import PaginaSelectorCampus from './pages/PaginaSelectorCampus';
import PaginaOferta from './pages/PaginaOferta';
import { PaginaActividades, MisActividades } from './pages/PaginaActividades';
import { DetalleActividad } from './pages/DetalleActividad';
import { PaginaAsistenciaActividad } from './pages/PaginaAsistenciaActividad';
import { PaginaRegistroInvitadoMisiones } from './pages/PaginaRegistroInvitadoMisiones';
import { PaginaRegistroInvitadoTrineo } from './pages/PaginaRegistroInvitadoTrineo';
import { GestionActividades } from './pages/GestionActividades';
import PaginaTerminosCondiciones from './pages/PaginaTerminosCondiciones';
import PaginaAvisoPrivacidad from './pages/PaginaAvisoPrivacidad';
import PaginaReportarProblemas from './pages/PaginaReportarProblemas';
import PaginaPreguntasFrecuentes from './pages/PaginaPreguntasFrecuentes';
import PaginaExperienciaEstudiantil from './pages/PaginaExperienciaEstudiantil';
import { RutaClubActividad } from './components/actividades/RutaClubActividad';
import { abrirPanelResponsable } from './services/panelResponsable';
import PaginaPerfilPreferencias from './pages/PaginaPerfilPreferencias';
import { PerfilAlumnoPanel } from './components/expediente/PerfilAlumnoPanel';
import { NavegacionPanel } from './components/layout/paneles-navegacion/NavegacionPanel';
import { usePanelAlumno } from './hooks/usePanelAlumno';
import { ELEMENTOS_NAV_ALUMNO, ELEMENTOS_NAV_ADMIN, ELEMENTOS_NAV_RESPONSABLE_CLUB, ELEMENTOS_NAV_RECTORIA, ELEMENTOS_NAV_MURAL } from './constants/navegacion';
import { FlujoOnboarding } from './components/onboarding/FlujoOnboarding';
import { EVENTO_TUTORIAL_ESTADO, notificarEstadoTutorial } from './hooks/useTutorialActivo';
import { ModalConsentimientoLegal } from './components/legal/ModalConsentimientoLegal';
import { api, request } from './services/api';

import PaginaEncuesta from './pages/PaginaEncuesta';
import { PaginaInicioSesionAdmin } from './pages/PaginaInicioSesionAdmin';
import { PaginaNoEncontrada } from './pages/PaginaNoEncontrada';
import { useAuthRedirect } from './hooks/useAuthRedirect';
import { useEstadoOnboarding } from './hooks/useEstadoOnboarding';
import { SplashScreen } from './components/ui/SplashScreen';
import { NAVBAR_HEIGHT, NAVBAR_HEIGHT_LOGO } from './constants/limites';

function RedireccionNoticias() {
  const { abrirActualizaciones } = useNoticias();
  const { authReady, estaAutenticado } = useAutenticacion();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!authReady) return;
    if (!estaAutenticado) {
      navigate('/campus/campeche/portal', { replace: true });
      return;
    }
    const eventos = location.pathname === '/eventos' || new URLSearchParams(location.search).get('seccion') === 'eventos';
    abrirActualizaciones(eventos ? 'evento' : 'todos');
    navigate('/campus/campeche/portal', { replace: true });
  }, [abrirActualizaciones, authReady, estaAutenticado, location.pathname, location.search, navigate]);

  return null;
}

function PerfilPorIdentificador() {
  const { id } = useParams();
  const { usuario } = useAutenticacion();
  const navigate = useNavigate();
  const idUsuario = usuario?.id_usuario ?? usuario?.id;
  const d = usePanelAlumno();

  if (!idUsuario) return <Navigate to="/campus/campeche/portal" replace />;
  if (String(id) !== String(idUsuario)) {
    return <Navigate to={`/usuarios/${idUsuario}/perfil`} replace />;
  }

  const opciones = d.club ? ELEMENTOS_NAV_ALUMNO : [
    ELEMENTOS_NAV_ALUMNO.find((item) => item.key === 'panel'),
    { key: 'postulaciones', label: 'Mis postulaciones', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5h6M9 12h6M9 16h6' },
    ...ELEMENTOS_NAV_ALUMNO.filter((item) => item.key === 'mis-actividades'),
  ];
  const rol = usuario?.id_rol;
  let elementosNav = [];
  let rutaPanel = null;
  if (rol === 1) {
    elementosNav = opciones;
    rutaPanel = '/campus/campeche/alumno/panel';
  } else if (rol === 3 || rol === 7) {
    elementosNav = ELEMENTOS_NAV_ADMIN;
    rutaPanel = '/admin/panel';
  } else if (rol === 4) {
    elementosNav = ELEMENTOS_NAV_RECTORIA;
    rutaPanel = '/rectoria/panel';
  } else if (rol === 6) {
    elementosNav = ELEMENTOS_NAV_MURAL;
    rutaPanel = '/mural/panel';
  } else if (rol === 2 || rol === 5) {
    elementosNav = ELEMENTOS_NAV_RESPONSABLE_CLUB;
    rutaPanel = '/campus/campeche/portal/responsable-de-club/panel';
  }

  // Mantiene el sidebar de escritorio al ver el perfil.
  if (elementosNav.length && rutaPanel) {
    return (
      <NavegacionPanel
        elementosNav={elementosNav}
        vistaActiva=""
        onVistaChange={(key) => key === 'panel'
          ? navigate(rutaPanel)
          : navigate(`${rutaPanel}?seccion=${key}`)}
        fullHeight={false}
      >
        <div className="mx-auto w-full max-w-3xl px-4 py-6 md:px-8 md:py-8">
          <PerfilAlumnoPanel />
        </div>
      </NavegacionPanel>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 md:px-8 md:py-8">
      <PerfilAlumnoPanel />
    </div>
  );
}

function RedireccionPerfilActual() {
  const { usuario } = useAutenticacion();
  const idUsuario = usuario?.id_usuario ?? usuario?.id;

  if (!idUsuario) return <Navigate to="/campus/campeche/portal" replace />;
  return <Navigate to={`/usuarios/${idUsuario}/perfil`} replace />;
}

// Las páginas públicas (landing y acerca) cambian entre sí como documentos
// separados: al navegar se vuelve al inicio de la página de destino, igual
// que un enlace tradicional. El sitio declara scroll-behavior: smooth en CSS,
// así que se fuerza «instant» para que el salto de ruta no se anime.
function ScrollAlInicio() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

const RUTAS_CONOCIDAS = [
  '/',
  '/conocenos',
  '/acerca-del-proyecto',
  '/conoce-clubs',
  '/campus',
  '/campus/campeche',
  '/campus/campeche/portal',
  '/panel',
  '/perfil',
  '/perfil/preferencias',
  '/usuarios/:id/perfil',
  '/campus/campeche/alumno/panel',
  '/campus/campeche/portal/club/:id',
  '/campus/campeche/portal/responsable-de-club/panel',
  '/campus/campeche/coordinacion/panel',
  '/encuesta/:slug',
  '/oferta',
  '/actividades',
  '/actividades/mis-registros',
  '/actividades/gestion',
  '/actividades/asistencia/:idEdicion',
  '/actividades/misiones/registro/:folio',
  '/actividades/trineo/registro/:folio',
  '/actividades/:slug',
  '/experiencia-estudiantil',
  '/terminos',
  '/privacidad',
  '/reportar-problemas',
  '/preguntas-frecuentes',
  '/noticias',
  '/eventos',
  '/calendario',
  '/admin/inicio-sesion',
  '/admin/panel',
  '/rectoria/panel',
  '/mural/panel',
];

function App() {
  const { estaAutenticado, authReady, tieneDispositivoConfiable, esAdmin, esCoordinacion, esResponsableClub, esRectoria, esResponsableMural, usuario, cerrarSesion, olvidarDispositivo, iniciarSesionConfiable, tieneInscripcionActiva } = useAutenticacion();
  const { itemsNav: panelItemsNav, onNavChange: panelOnNavChange } = usePanelNav();
  const { actualizacionesAbiertas } = useNoticias();
  const { tema, modoOscuro } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const clubesLoading = false;
  const { redirigirPostLogin } = useAuthRedirect();
  const { estado: estadoOnboarding, esAlumno: esAlumnoOnboarding, marcarCompletado: marcarCompletadoOnboarding } = useEstadoOnboarding(usuario);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const loginAbiertoPorRuta = location.state?.abrirLogin === true;
  const mostrarModalLogin = showLogin || loginAbiertoPorRuta;
  const [confirmarLogout, setConfirmarLogout] = useState(false);

  useEffect(() => {
    const abrirAcceso = () => {
      setShowLogin(true);
      navigate('/campus/campeche/portal', { replace: true });
    };
    window.addEventListener('clubsunid:reautenticacion-requerida', abrirAcceso);
    return () => window.removeEventListener('clubsunid:reautenticacion-requerida', abrirAcceso);
  }, [navigate]);
  const [catalogoKey] = useState(0);
  const [heroVisible, setHeroVisible] = useState(true);
  const [splashDone, setSplashDone] = useState(false);
  const [onboardingAbierto, setOnboardingAbierto] = useState(false);
  const [consentimientoPendiente, setConsentimientoPendiente] = useState(false);
  const [consentimientoError, setConsentimientoError] = useState(false);
  const [, setRevisionTutorial] = useState(0);

  useEffect(() => {
    const alCambiarTutorial = () => setRevisionTutorial((revision) => revision + 1);
    window.addEventListener(EVENTO_TUTORIAL_ESTADO, alCambiarTutorial);
    return () => window.removeEventListener(EVENTO_TUTORIAL_ESTADO, alCambiarTutorial);
  }, []);

  useEffect(() => {
    const alExpirarSesion = () => setShowLogin(true);
    window.addEventListener('clubsunid:session-expired', alExpirarSesion);
    return () => window.removeEventListener('clubsunid:session-expired', alExpirarSesion);
  }, []);

  const idUsuario = usuario?.id_usuario ?? usuario?.id;
  const claveTutorialAlumno = idUsuario ? `tutorial_alumno_${idUsuario}_pending` : null;
  const claveTutorialEnCurso = idUsuario ? `tutorial_alumno_${idUsuario}_en_curso` : null;
  const tutorialEnCurso = !!claveTutorialEnCurso && (() => { try { return localStorage.getItem(claveTutorialEnCurso) === 'true'; } catch { return false; } })();
  const tutorialPendiente = !!claveTutorialAlumno && (() => { try { return !!localStorage.getItem(claveTutorialAlumno); } catch { return false; } })();

  const dejarTutorialAlumnoPendiente = useCallback((repetir = false) => {
    if (!claveTutorialAlumno) return;
    try { localStorage.setItem(claveTutorialAlumno, repetir ? 'repetir' : 'true'); } catch { /* La solicitud se puede volver a iniciar desde Ayuda. */ }
    notificarEstadoTutorial(true);
  }, [claveTutorialAlumno]);

  const lanzarTutorialAlumno = useCallback((repetir = false) => {
    const rutaPanelAlumno = '/campus/campeche/alumno/panel';
    if (location.pathname === rutaPanelAlumno) {
      window.dispatchEvent(new CustomEvent('clubsunid:iniciar-tutorial-alumno', { detail: { repetir } }));
      return;
    }
    dejarTutorialAlumnoPendiente(repetir);
    navigate(rutaPanelAlumno);
  }, [location.pathname, navigate, dejarTutorialAlumnoPendiente]);

  // Mientras el tutorial del alumno esté pendiente o en curso, no permitir otras rutas.
  useEffect(() => {
    if (!estaAutenticado || !(tutorialPendiente || tutorialEnCurso)) return;
    const rutaPanelAlumno = '/campus/campeche/alumno/panel';
    if (location.pathname !== rutaPanelAlumno) {
      navigate(rutaPanelAlumno, { replace: true });
    }
  }, [estaAutenticado, tutorialPendiente, tutorialEnCurso, location.pathname, navigate]);

  const lanzarTutorialResponsable = useCallback((repetir = false) => {
    const rutaPanelResponsable = '/campus/campeche/portal/responsable-de-club/panel';
    const idUsuario = usuario?.id_usuario ?? usuario?.id;
    if (location.pathname === rutaPanelResponsable) {
      window.dispatchEvent(new CustomEvent('clubsunid:iniciar-tutorial-responsable', { detail: { repetir } }));
      return;
    }
    if (idUsuario) {
      try { localStorage.setItem(`tutorial_responsable_${idUsuario}_pending`, repetir ? 'repetir' : 'true'); } catch { /* La solicitud se puede volver a iniciar desde Ayuda. */ }
      notificarEstadoTutorial(true);
    }
    navigate(rutaPanelResponsable);
  }, [location.pathname, navigate, usuario?.id_usuario, usuario?.id]);

  useEffect(() => {
    const controlarMenuTutorial = (evento) => setMenuAbierto(evento.detail?.abierto === true);
    const eventos = ['clubsunid:menu-tutorial', 'clubsunid:menu-tutorial-alumno'];
    eventos.forEach((nombre) => window.addEventListener(nombre, controlarMenuTutorial));
    return () => eventos.forEach((nombre) => window.removeEventListener(nombre, controlarMenuTutorial));
  }, []);

  useEffect(() => {
    const solicitarRepeticion = () => lanzarTutorialAlumno(true);
    window.addEventListener('clubsunid:repetir-tutorial-alumno', solicitarRepeticion);
    return () => window.removeEventListener('clubsunid:repetir-tutorial-alumno', solicitarRepeticion);
  }, [lanzarTutorialAlumno]);

  useEffect(() => {
    const solicitarRepeticion = () => lanzarTutorialResponsable(true);
    window.addEventListener('clubsunid:repetir-tutorial-responsable', solicitarRepeticion);
    return () => window.removeEventListener('clubsunid:repetir-tutorial-responsable', solicitarRepeticion);
  }, [lanzarTutorialResponsable]);

  useEffect(() => {
    if (!authReady || !estaAutenticado || mostrarModalLogin) return undefined;
    let vigente = true;
    api.get('/legal/estado').then((data) => {
      if (!vigente) return;
      setConsentimientoError(false);
      setConsentimientoPendiente(!data?.completo);
    }).catch(() => {
      if (vigente) {
        setConsentimientoError(true);
        setConsentimientoPendiente(true);
      }
    });
    return () => { vigente = false; };
  }, [authReady, estaAutenticado, mostrarModalLogin, usuario?.id_usuario]);

  const debeAbrirOnboarding =
    authReady && estaAutenticado && esAlumnoOnboarding && estadoOnboarding === 'pendiente' && !onboardingAbierto && !consentimientoPendiente;

  const onboardingAbiertoEfectivo =
    onboardingAbierto || debeAbrirOnboarding;

  useEffect(() => {
    if (!onboardingAbiertoEfectivo) return;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = anterior;
    };
  }, [onboardingAbiertoEfectivo]);

  // El estado del onboarding es derivado de `debeAbrirOnboarding`; no se
  // sincroniza con setState dentro de un effect. La condición se calcula
  // directamente en el render para evitar cascadas de render.

  const handleScrollChange = useCallback((isScrolled) => {
    setHeroVisible(!isScrolled);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHeroVisible(window.scrollY <= 5);
  }, [location.pathname]);

  const handleLoginSuccess = useCallback(() => {
    setShowLogin(false);
    if (location.state?.abrirLogin) {
      navigate(location.pathname, { replace: true, state: null });
    }
    if (!actualizacionesAbiertas && location.pathname !== '/noticias' && location.pathname !== '/calendario' && !location.pathname.startsWith('/actividades')) redirigirPostLogin();
  }, [redirigirPostLogin, location.pathname, location.state, actualizacionesAbiertas, navigate]);

  const handleLoginClick = useCallback(async () => {
    // Tras un logout la cuenta confiable sigue en el navegador. Intenta
    // recuperar la sesión antes de mostrar el formulario OTP; si no existe,
    // expiró o fue revocada, el modal ofrece el acceso normal.
    const resultado = await iniciarSesionConfiable();
    if (resultado.ok) {
      handleLoginSuccess();
      return;
    }
    setShowLogin(true);
  }, [handleLoginSuccess, iniciarSesionConfiable]);

  const aceptarLegalDesdeLogin = useCallback(async () => {
    await request('/legal/aceptar', { method: 'POST', body: JSON.stringify({ terminos: true, privacidad: true }) });
    setConsentimientoPendiente(false);
  }, []);

  // Al abrir un documento legal desde el login se cierra el modal para que la
  // página no quede tapada. El botón «Volver al inicio de sesión» regresa al
  // portal con `abrirLogin` y el efecto de abajo vuelve a mostrar el modal.
  const abrirDocumentoLegal = useCallback((campo) => {
    setShowLogin(false);
    navigate(campo === 'terminos' ? '/terminos' : '/privacidad', {
      state: { desdeLogin: true, rutaOrigen: `${location.pathname}${location.search}` },
    });
  }, [navigate, location.pathname, location.search]);

  async function handleLogout() {
    try {
      await cerrarSesion();
    } catch (err) {
      console.error('[Auth] No se pudo completar el cierre de sesión:', err);
    } finally {
      navigate('/campus/campeche/portal');
      setMenuAbierto(false);
      setConfirmarLogout(false);
    }
  }

  async function handleForgetDevice() {
    try {
      await olvidarDispositivo();
    } catch (err) {
      console.error('[Auth] No se pudo olvidar el dispositivo:', err);
    } finally {
      navigate('/campus/campeche/portal');
      setMenuAbierto(false);
      setConfirmarLogout(false);
    }
  }

  const mostrarFiltros = location.pathname === '/campus/campeche/portal';
  const esDetalleClubPortal = location.pathname.startsWith('/campus/campeche/portal/club/');

  // La landing /conoce-clubs y la página /acerca-del-proyecto se montan
  // fuera del layout del sistema con este return temprano (mismo patrón que
  // la encuesta): informativas, sin navbar del sistema.
  const esLandingGeneral = location.pathname === '/';
  const esConocenos = location.pathname === '/conocenos';
  const esSelectorCampus = location.pathname === '/campus';
  const esOferta = location.pathname === '/oferta';
  const esExperienciaEstudiantil = location.pathname === '/experiencia-estudiantil';
  const esLegal = ['/terminos', '/privacidad', '/reportar-problemas'].includes(location.pathname);
  const esPreguntasFrecuentes = location.pathname === '/preguntas-frecuentes';
  const esLandingCampeche = location.pathname === '/campus/campeche';
  const esAcercaProyecto = location.pathname === '/acerca-del-proyecto';
  const esLandingStandalone = esLandingGeneral || esConocenos || esSelectorCampus || esOferta || esExperienciaEstudiantil || esLandingCampeche || esAcercaProyecto || esLegal || esPreguntasFrecuentes || onboardingAbierto;

  // Los cuatro paneles muestran el logotipo completo en la navbar; el detalle de
  // club conserva la variante compacta ("Volver al Portal"), y por eso su altura
  // coincide con NAVBAR_HEIGHT y no con la del logotipo de NAVBAR_HEIGHT_LOGO.
  const esRutaPanel = ['/campus/campeche/alumno/panel', '/campus/campeche/portal/responsable-de-club/panel', '/admin/panel', '/rectoria/panel', '/mural/panel', '/perfil'].includes(location.pathname) || /^\/usuarios\/\d+\/perfil$/.test(location.pathname);
  const alturaNavbar = esRutaPanel ? NAVBAR_HEIGHT_LOGO : NAVBAR_HEIGHT;
  const chatClubAbierto = esRutaPanel && new URLSearchParams(location.search).get('seccion') === 'chat-club';

  // La encuesta pública se monta FUERA del layout de abajo, a propósito: es la
  // única ruta que no vive dentro de la aplicación. El catálogo ("/" y
  // "/club/:id") también se puede ver sin sesión, pero se muestra con la navbar y
  // el botón de iniciar sesión; quien abre un enlace de encuesta no tiene por qué
  // ver menús que no puede usar. Por eso va con un return temprano y no como un
  // <Route> más.
  //
  // Este return tiene que declarar su propio <Routes>. Montar la página suelta
  // aquí fuera de cualquier <Route> la dejaba sin contexto de enrutado, y
  // useParams() devolvía {}: el slug llegaba como undefined y la pantalla pedía
  // `/api/encuestas/publico/undefined` aunque el enlace fuera correcto.
  //
  // El key en el pathname hace que cambiar de enlace remonte el componente y
  // que las respuestas de la encuesta anterior no queden pegadas.
  //
  // El catch-all es respaldo del return temprano: cualquier /encuesta/... que
  // no sea un slug válido (vacío, segmentos extra) recibe la 404 en vez de
  // una pantalla en blanco sin navbar.
  if (location.pathname.startsWith('/encuesta/')) {
    return (
      <>
        <Routes>
          <Route
            path="/encuesta/:slug"
            element={<PaginaEncuesta key={location.pathname} onLoginClick={handleLoginClick} />}
          />
          <Route path="*" element={<PaginaNoEncontrada />} />
        </Routes>
        {mostrarModalLogin && (
          <ModalInicioSesion onClose={handleLoginSuccess} onAceptarLegal={aceptarLegalDesdeLogin} onVerDocumento={abrirDocumentoLegal} />
        )}
      </>
    );
  }

  // El acceso de administración vive fuera del modal OTP y del layout del
  // sistema: es una pantalla de login simple, igual que la encuesta pública.
  if (location.pathname === '/admin/inicio-sesion') {
    return (
      <>
        <ScrollAlInicio />
        <PaginaInicioSesionAdmin
          onSuccess={handleLoginSuccess}
          onAceptarLegal={aceptarLegalDesdeLogin}
        />
      </>
    );
  }

  // Una URL que no coincide con ninguna ruta declarada se muestra sin navbar,
  // sin navegación inferior ni pie: solo la página 404.
  const esRutaConocida = RUTAS_CONOCIDAS.some((ruta) => matchPath({ path: ruta, end: true }, location.pathname));
  if (!esRutaConocida) {
    return (
      <>
        <ScrollAlInicio />
        <PaginaNoEncontrada />
      </>
    );
  }

  // La landing /conoce-clubs y /acerca-del-proyecto son informativas y se
  // montan fuera del layout del sistema (mismo patrón que la encuesta): sin
  // navbar ni menú hamburguesa, sin navegación inferior, splash ni popups.
  // Cada una lleva su propia barra de marca; permisos y rutas del resto no
  // cambian. El guard es igualdad exacta: si este return se ejecuta, el
  // pathname es literalmente una de las dos rutas y su <Route> siempre
  // coincide; las variantes (p. ej. la versión mal escrita de acerca) caen
  // en el layout del sistema y su catch-all 404.
  if (location.pathname === '/conoce-clubs') {
    return <Navigate to="/campus/campeche" replace />;
  }

  if (location.pathname === '/acerca-del-proyecto') {
    return <Navigate to="/conocenos" replace />;
  }

  if (esLandingStandalone) {
    return (
      <>
        <ScrollAlInicio />
        <Routes>
          {esLandingGeneral && <Route path="/" element={<PaginaLandingGeneral />} />}
          {esConocenos && <Route path="/conocenos" element={<PaginaAcercaProyecto />} />}
          {esSelectorCampus && <Route path="/campus" element={<PaginaSelectorCampus />} />}
          {esOferta && <Route path="/oferta" element={<PaginaOferta />} />}
          {esExperienciaEstudiantil && <Route path="/experiencia-estudiantil" element={<PaginaExperienciaEstudiantil />} />}
          {esLegal && <Route path="/terminos" element={<PaginaTerminosCondiciones />} />}
          {esLegal && <Route path="/privacidad" element={<PaginaAvisoPrivacidad />} />}
          {esLegal && <Route path="/reportar-problemas" element={<PaginaReportarProblemas />} />}
          {esPreguntasFrecuentes && <Route path="/preguntas-frecuentes" element={<PaginaPreguntasFrecuentes />} />}
          {esLandingCampeche && <Route path="/campus/campeche" element={<PaginaConoceClubs />} />}
        </Routes>
        {mostrarModalLogin && <ModalInicioSesion onClose={handleLoginSuccess} onAceptarLegal={aceptarLegalDesdeLogin} onVerDocumento={abrirDocumentoLegal} />}
      </>
    );
  }

  function irAPanel() {
    if (esCoordinacion) {
      navigate('/admin/panel');
    } else if (esAdmin) {
      navigate('/admin/panel');
    } else if (esResponsableClub) {
      abrirPanelResponsable(navigate);
    } else if (esRectoria) {
      navigate('/rectoria/panel');
    } else if (esResponsableMural) {
      navigate('/mural/panel');
    } else {
      navigate('/campus/campeche/alumno/panel');
    }
    setMenuAbierto(false);
  }

   function irACatalogo() {
    navigate('/campus/campeche/portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

return (
      <div
        className={`min-h-dvh font-sans transition-colors duration-300 overflow-x-clip ${chatClubAbierto ? 'pb-[calc(3.4375rem+env(safe-area-inset-bottom,0px))]' : 'pb-[calc(4rem+env(safe-area-inset-bottom,0px))]'} lg:pb-0 ${esLandingGeneral ? '' : 'lg:pt-[var(--navbar-height)]'} ${tema.bg} ${tema.text}`}
      style={{ '--navbar-height': modoOscuro && !esLandingGeneral && !esOferta && location.pathname !== '/campus/campeche/portal' ? `${alturaNavbar}px` : '0px' }}
    >
      {consentimientoPendiente && estaAutenticado && !['/terminos', '/privacidad'].includes(location.pathname) && (
        consentimientoError ? (
          <div className="fixed inset-0 z-[1000] bg-slate-50 dark:bg-[#0b111e] flex items-center justify-center px-4">
            <div className="w-full max-w-md rounded-2xl p-8 border bg-white dark:bg-[#0e162c] border-slate-200 dark:border-slate-700/50">
              <p className="text-sm text-red-500">No se pudo verificar la aceptación de los documentos legales.</p>
              <button type="button" onClick={() => window.location.reload()} className="mt-4 bg-amber-400 text-[#0e162c] font-black text-xs uppercase tracking-wider rounded-xl px-4 py-3 cursor-pointer">Reintentar</button>
            </div>
          </div>
        ) : (
          <ModalConsentimientoLegal onAceptar={async () => { await request('/legal/aceptar', { method: 'POST', body: JSON.stringify({ terminos: true, privacidad: true }) }); setConsentimientoPendiente(false); }} />
        )
      )}
      <SplashScreen authReady={authReady} clubesLoading={clubesLoading} onFinish={() => setSplashDone(true)} />

      {!esLandingGeneral && !esOferta && (
        <BarraNavegacion
          splashActivo={!splashDone}
          menuAbierto={menuAbierto}
          setMenuAbierto={setMenuAbierto}
          onLogoClick={irACatalogo}
          user={usuario}
          onLoginClick={handleLoginClick}
          onLogout={() => setConfirmarLogout(true)}
          onPanelClick={irAPanel}
          mostrarFiltros={mostrarFiltros}
          mostrarNoticias={mostrarFiltros || esDetalleClubPortal || location.pathname === '/calendario' || location.pathname === '/admin/panel' || location.pathname === '/campus/campeche/alumno/panel' || location.pathname === '/campus/campeche/portal/responsable-de-club/panel' || /^\/usuarios\/\d+\/perfil$/.test(location.pathname)}
          mostrarLogo={esRutaPanel}
          onVolverCatalogo={irACatalogo}
          contenidoMax={location.pathname.startsWith('/campus/campeche/portal/club/') ? '7xl' : null}
          heroVisible={heroVisible}
          onScrollChange={handleScrollChange}
          itemsNav={panelItemsNav}
          onNavChange={panelOnNavChange}
          ocultarHamburguesa={true}
        />
      )}

      {!onboardingAbiertoEfectivo && estaAutenticado && !tutorialPendiente && !tutorialEnCurso && !(location.pathname === '/calendario' && new URLSearchParams(location.search).get('vista') === 'mural') && <ModalNoticias />}
      {!onboardingAbiertoEfectivo && estaAutenticado && <ModalActualizaciones onLoginClick={handleLoginClick} />}

      <ModalCerrarSesion
        show={confirmarLogout}
        onClose={() => setConfirmarLogout(false)}
        onCerrarSesion={handleLogout}
        onOlvidarDispositivo={handleForgetDevice}
        mostrarOlvidarDispositivo={tieneDispositivoConfiable}
      />

      {mostrarModalLogin && (
        <ModalInicioSesion onClose={handleLoginSuccess} onAceptarLegal={aceptarLegalDesdeLogin} onVerDocumento={abrirDocumentoLegal} />
      )}

      {onboardingAbiertoEfectivo && (
        <div className="scrollbar-amber fixed inset-0 z-[1000] flex items-stretch justify-center overflow-y-auto bg-slate-50 dark:bg-[#0b111e] p-0 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
          <div className="flex min-h-[100dvh] w-full flex-col px-4 py-6 sm:px-6">
            <FlujoOnboarding
              onCompletar={() => {
                marcarCompletadoOnboarding();
                setOnboardingAbierto(false);
                if (location.pathname.startsWith('/actividades')) dejarTutorialAlumnoPendiente();
                else lanzarTutorialAlumno(false);
              }}
            />
          </div>
        </div>
      )}

      <Routes>
        <Route path="/actividades" element={<PaginaActividades />} />
        <Route path="/actividades/mis-registros" element={<MisActividades onLoginClick={handleLoginClick} />} />
        <Route path="/actividades/gestion" element={<GestionActividades onLoginClick={handleLoginClick} />} />
        <Route path="/actividades/asistencia/:idEdicion" element={<PaginaAsistenciaActividad key={location.pathname} onLoginClick={handleLoginClick} />} />
        <Route path="/actividades/misiones/registro/:folio" element={<PaginaRegistroInvitadoMisiones key={location.pathname} />} />
        <Route path="/actividades/trineo/registro/:folio" element={<PaginaRegistroInvitadoTrineo key={location.pathname} />} />
        <Route path="/actividades/:slug" element={<DetalleActividad onLoginClick={handleLoginClick} />} />
        <Route path="/campus/campeche/portal" element={
          <PaginaInicio key={catalogoKey} onLoginClick={handleLoginClick} />
        } />
        <Route path="/noticias" element={<RedireccionNoticias />} />
        <Route path="/eventos" element={<RedireccionNoticias />} />
        <Route path="/calendario" element={<PaginaCalendario onLoginClick={handleLoginClick} />} />
        {/* Compatibilidad: la landing anterior de Campeche ahora vive en
            /campus/campeche. */}
        <Route path="/conoce-clubs" element={<Navigate to="/campus/campeche" replace />} />
        <Route path="/acerca-del-proyecto" element={<Navigate to="/conocenos" replace />} />
        <Route path="/conocenos" element={<PaginaAcercaProyecto />} />
        <Route path="/oferta" element={<PaginaOferta />} />
        <Route path="/terminos" element={<PaginaTerminosCondiciones />} />
        <Route path="/privacidad" element={<PaginaAvisoPrivacidad />} />
        <Route path="/reportar-problemas" element={<PaginaReportarProblemas />} />
        <Route path="/preguntas-frecuentes" element={<PaginaPreguntasFrecuentes />} />
        <Route path="/experiencia-estudiantil" element={<PaginaExperienciaEstudiantil />} />
        <Route path="/perfil/preferencias" element={
          <RutaProtegida requiereAlumno>
            <PaginaPerfilPreferencias />
          </RutaProtegida>
        } />
        <Route path="/perfil" element={
          <RutaProtegida>
            <RedireccionPerfilActual />
          </RutaProtegida>
        } />
        <Route path="/usuarios/:id/perfil" element={
          <RutaProtegida>
            <PerfilPorIdentificador />
          </RutaProtegida>
        } />
        <Route path="/campus/campeche/portal/club/:id" element={
          <RutaClubActividad onLoginClick={handleLoginClick} />
        } />
        <Route path="/panel" element={<Navigate to="/campus/campeche/alumno/panel" replace />} />
        <Route path="/campus/campeche/alumno/panel" element={
          <RutaProtegida>
            <PanelAlumno />
          </RutaProtegida>
        } />
        <Route path="/campus/campeche/portal/responsable-de-club/panel" element={
          <RutaProtegida requierePresidente>
            <PanelResponsableClub />
          </RutaProtegida>
        } />
        <Route path="/admin/panel" element={
          <RutaProtegida requiereAdminOCoordinacion>
            <PanelAdmin />
          </RutaProtegida>
        } />
        <Route path="/rectoria/panel" element={
          <RutaProtegida requiereRectoria>
            <PanelRectoria />
          </RutaProtegida>
        } />
        <Route path="/campus/campeche/coordinacion/panel" element={
          <RutaProtegida requiereAdminOCoordinacion>
            <PanelAdmin />
          </RutaProtegida>
        } />
        <Route path="/mural/panel" element={
          <RutaProtegida requiereResponsableMural>
            <PanelMural />
          </RutaProtegida>
        } />
        {/* Catch-all: cualquier ruta desconocida (incluida la versión mal
            escrita de /acerca-del-proyecto, sin alias ni redirección) sirve
            la 404 personalizada con la navbar del sistema. */}
        <Route path="*" element={<PaginaNoEncontrada />} />
      </Routes>

      {!onboardingAbiertoEfectivo && (
        <NavegacionInferiorMovil
          estaAutenticado={estaAutenticado}
          tieneInscripcionActiva={tieneInscripcionActiva}
          onLoginClick={handleLoginClick}
          onInicioClick={irACatalogo}
        />
      )}
      {location.pathname === '/campus/campeche/portal' && <PiePagina />}
    </div>
  );
}

export default App;
